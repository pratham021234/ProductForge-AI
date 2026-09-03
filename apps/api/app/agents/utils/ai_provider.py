import logging
from typing import Type, TypeVar, Any, Optional
from pydantic import BaseModel
from tenacity import retry, stop_after_attempt, wait_exponential

try:
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain_core.output_parsers import PydanticOutputParser
    from langchain_core.prompts import PromptTemplate
    HAS_LANGCHAIN_GOOGLE = True
except ImportError:
    HAS_LANGCHAIN_GOOGLE = False

from app.core.config import settings

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

class AIProvider:
    """
    Production-grade AI Provider using LangChain with strict JSON validation and retries.
    """
    def __init__(self, model_name: str = "gemini-1.5-pro", temperature: float = 0.2):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = model_name
        self.temperature = temperature
        self.llm = None
        
        if HAS_LANGCHAIN_GOOGLE and self.api_key:
            self.llm = ChatGoogleGenerativeAI(
                model=model_name,
                google_api_key=self.api_key,
                temperature=temperature,
                max_retries=2
            )

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def generate_structured(self, prompt: str, schema: Type[T]) -> T:
        """
        Calls the LLM and guarantees output matching the provided Pydantic schema.
        Retries up to 3 times on parsing failure.
        """
        if not self.llm:
            if not HAS_LANGCHAIN_GOOGLE:
                raise RuntimeError("langchain-google-genai is not installed.")
            if not self.api_key:
                raise ValueError("GEMINI_API_KEY is required for AIProvider.")
                
        parser = PydanticOutputParser(pydantic_object=schema)
        
        # Enforce strict JSON output by injecting instructions
        format_instructions = parser.get_format_instructions()
        
        final_prompt = f"""
        {prompt}
        
        {format_instructions}
        
        Return ONLY valid JSON. No markdown blocks, no explanations.
        """
        
        response = await self.llm.ainvoke(final_prompt)
        
        try:
            parsed_result = parser.invoke(response)
            return parsed_result
        except Exception as e:
            logger.error(f"Failed to parse LLM output: {e}")
            logger.debug(f"Raw Output: {getattr(response, 'content', response)}")
            raise e
