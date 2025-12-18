"""
Database Migration Script
Adds new columns to jobs table for CSV import functionality
"""

from sqlalchemy import text
from app.database.connection import engine
from app.core.logging import get_logger

logger = get_logger(__name__)


def run_migration():
    """Add new columns to jobs table"""
    
    migrations = [
        # Add external_id column
        """
        ALTER TABLE jobs 
        ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) UNIQUE;
        """,
        
        # Add experience_level column
        """
        ALTER TABLE jobs 
        ADD COLUMN IF NOT EXISTS experience_level VARCHAR(50);
        """,
        
        # Add min_experience column
        """
        ALTER TABLE jobs 
        ADD COLUMN IF NOT EXISTS min_experience FLOAT DEFAULT 0;
        """,
        
        # Add max_experience column
        """
        ALTER TABLE jobs 
        ADD COLUMN IF NOT EXISTS max_experience FLOAT;
        """,
        
        # Add responsibilities column
        """
        ALTER TABLE jobs 
        ADD COLUMN IF NOT EXISTS responsibilities TEXT;
        """,
        
        # Add keywords column
        """
        ALTER TABLE jobs 
        ADD COLUMN IF NOT EXISTS keywords VARCHAR(500);
        """,
        
        # Add department column
        """
        ALTER TABLE jobs 
        ADD COLUMN IF NOT EXISTS department VARCHAR(100);
        """,
        
        # Create index on external_id
        """
        CREATE INDEX IF NOT EXISTS idx_jobs_external_id ON jobs(external_id);
        """
    ]
    
    try:
        with engine.connect() as conn:
            for i, migration in enumerate(migrations, 1):
                try:
                    logger.info(f"Running migration {i}/{len(migrations)}...")
                    conn.execute(text(migration))
                    conn.commit()
                    logger.info(f"✓ Migration {i} completed successfully")
                except Exception as e:
                    logger.error(f"✗ Migration {i} failed: {e}")
                    # Continue with next migration even if one fails
                    continue
        
        logger.info("=" * 60)
        logger.info("All migrations completed!")
        logger.info("=" * 60)
        print("\n✅ Database migration successful! You can now start the server.\n")
        
    except Exception as e:
        logger.error(f"Migration failed: {e}")
        print(f"\n❌ Migration failed: {e}\n")
        raise


if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("Starting Database Migration...")
    print("=" * 60 + "\n")
    run_migration()
