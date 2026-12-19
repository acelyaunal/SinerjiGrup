with attributes as (
  select c.relname as table_name,a.attname as column_name,a.attnum,
    not a.attnotnull as nullable,d.adbin is not null as has_default,a.attgenerated <> '' as generated,
    case t.typname when 'bool' then 'boolean' when 'int2' then 'number' when 'int4' then 'number'
      when 'int8' then 'number' when 'numeric' then 'number' when 'jsonb' then 'Json'
      else case when t.typtype='e' then (select string_agg('"'||enumlabel||'"',' | ' order by enumsortorder) from pg_enum where enumtypid=t.oid) else 'string' end
    end as ts_type
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped
  join pg_type t on t.oid=a.atttypid
  left join pg_attrdef d on d.adrelid=c.oid and d.adnum=a.attnum
  where n.nspname='public' and c.relkind='r'
), groups as (
  select table_name,
    string_agg('    '||column_name||': '||ts_type||case when nullable then ' | null' else '' end||';',E'\n' order by attnum) as row_fields,
    string_agg('    '||column_name||case when nullable or has_default then '?' else '' end||': '||ts_type||case when nullable then ' | null' else '' end||';',E'\n' order by attnum) filter (where not generated) as insert_fields
  from attributes group by table_name
)
select '// Generated from the local PostgreSQL migration schema.' || E'\n' ||
  'import type { Json } from "./database.types";' || E'\n\n' ||
  'type Table<Row, Insert> = { Row: Row; Insert: Insert; Update: Partial<Insert>; Relationships: [] };' || E'\n\n' ||
  'export type Tables = {' || E'\n' ||
  string_agg('  '||table_name||': Table<{'||E'\n'||row_fields||E'\n'||'  }, {'||E'\n'||insert_fields||E'\n'||'  }>;',E'\n' order by table_name)
  || E'\n};'
from groups;
