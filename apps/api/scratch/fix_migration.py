import os
import re

migration_dir = r"d:\ProductForge AI v1\apps\api\alembic\versions"
for filename in os.listdir(migration_dir):
    if filename.endswith(".py") and "4dc9004bd5e7" in filename:
        filepath = os.path.join(migration_dir, filename)
        with open(filepath, 'r') as f:
            content = f.read()
            
        # Replace op.drop_table('name') with op.execute('DROP TABLE IF EXISTS name CASCADE')
        content = re.sub(
            r"op\.drop_table\('([^']+)'\)",
            r'op.execute("DROP TABLE IF EXISTS \1 CASCADE")',
            content
        )
        
        # We should also CASCADE the drops for columns and indices if they conflict? No, dropping the table cascading takes care of the indices and constraints.
        
        with open(filepath, 'w') as f:
            f.write(content)
        print(f"Fixed {filename}")
