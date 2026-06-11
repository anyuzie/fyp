import json

with open('/Users/wenhan/Documents/GitHub/greener-routes/server/database_scripts/survey.json', 'r') as f:
    data = json.load(f)

# SQL Escape single quotes
def sql_val(val):
    if val is None:
        return "NULL"
    if isinstance(val, (dict, list)):
        # Convert to JSON string and escape single quotes within JSON
        json_str = json.dumps(val)
        return "'" + json_str.replace("'", "''") + "'::jsonb"
    if isinstance(val, str):
        return "'" + val.replace("'", "''") + "'"
    return str(val)

# Use format instead of f-string to avoid brace confusion with JSONB casts
sql_template = """INSERT INTO surveys (
    form_id,
    title,
    description,
    status,
    min_responses,
    created_at,
    created_by,
    survey_type,
    metadata,
    schema_json
) VALUES (
    {form_id},
    {title},
    {description},
    {status},
    {min_responses},
    {created_at},
    {created_by},
    {survey_type},
    {metadata},
    {schema_json}
);"""

sql = sql_template.format(
    form_id=data.get('form_id', 'DEFAULT'),
    title=sql_val(data.get('title')),
    description=sql_val(data.get('description')),
    status=sql_val(data.get('status')),
    min_responses=data.get('min_responses', 0),
    created_at=sql_val(data.get('created_at')),
    created_by=data.get('created_by', 1),
    survey_type=sql_val(data.get('survey_type', 'AUTHENTICATED')),
    metadata=sql_val(data.get('metadata', {})),
    schema_json=sql_val(data.get('schema_json', {}))
)

with open('/Users/wenhan/Documents/GitHub/greener-routes/server/database_scripts/survey_insert.sql', 'w') as f:
    f.write(sql)
