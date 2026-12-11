from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0002_profile_bio_profile_github_url_profile_headline_and_more'),
    ]

    operations = [
        migrations.RunSQL(
            sql="""
                CREATE UNIQUE INDEX auth_user_username_ci_uniq
                ON auth_user (LOWER(username));
            """,
            reverse_sql="""
                DROP INDEX auth_user_username_ci_uniq;
            """,
        ),
        migrations.RunSQL(
            sql="""
                CREATE UNIQUE INDEX auth_user_email_ci_uniq
                ON auth_user (LOWER(email))
                WHERE email <> '';
            """,
            reverse_sql="""
                DROP INDEX auth_user_email_ci_uniq;
            """,
        ),
    ]