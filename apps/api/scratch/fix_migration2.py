import os
import re

migration_dir = r"d:\ProductForge AI v1\apps\api\alembic\versions"
for filename in os.listdir(migration_dir):
    if filename.endswith(".py") and "4dc9004bd5e7" in filename:
        filepath = os.path.join(migration_dir, filename)
        with open(filepath, 'r') as f:
            content = f.read()
            
        # Replace op.drop_constraint with raw SQL that uses IF EXISTS
        def repl(match):
            constraint = match.group(1)
            table = match.group(2)
            if "fkey" in constraint or "pkey" in constraint or "key" in constraint:
                return f"op.execute('ALTER TABLE {table} DROP CONSTRAINT IF EXISTS {constraint} CASCADE')"
            return match.group(0)

        content = re.sub(
            r"op\.drop_constraint\(op\.f\('([^']+)'\),\s*'([^']+)',\s*type_='([^']+)'\)",
            repl,
            content
        )
        
        with open(filepath, 'w') as f:
            f.write(content)
        print(f"Fixed {filename}")
