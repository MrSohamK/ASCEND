# Architecture

Next.js App Router renders the initial page from a server projection. React uses hash navigation for the demo and submits JSON to a single same-origin POST endpoint. The response supplies a new projection scoped to the viewer. Type-only imports and pure role predicates keep the client independent of SQLite. The server verifies permissions even when someone bypasses the UI.

## Data paths

The private local application uses Node 24's SQLite driver, WAL mode, foreign keys and immediate write transactions. The migration checks user_version. Seed creation and schema changes share a transaction. Profiles expose display fields. Users and sessions store private access data. Post and comment author tables hold the association for anonymous entries. The public feed masks anonymous authors in SQL.

Items share an owner, price, currency, approval state and category. Sessions and workshops have availability slots, bookings and completion-gated reviews. A partial unique index and a capacity trigger guard seats. Courses and challenges share modules, steps, enrolments and progress. A step is a lesson or daily activity. Opportunity listings carry external HTTPS links. Fees are rounded to whole INR and captured when the simulated transaction occurs.

A hosted request creates a clean in-memory database seeded with the session start time. It applies an authenticated SQLite changeset and returns a new encrypted cookie following allowed writes. A single deployment key protects all requests for that build. There is no persistent hosted database. Independent browsers never share edits. Simultaneous tabs can overwrite each other. A new build resets the preview. No local roles or provider calls are available there.

## Production transition

Move identity to Supabase Auth and ownership to UUIDs in PostgreSQL. Migrate schema and test fixtures separately. Put identity mappings in a private schema, expose public views, scope row-level policies by verified identity and retain server-side role checks. Move booking and commission updates into database functions with row locks and time-range exclusion constraints. Add pagination, indexed search, shared abuse controls, backups and audited deletion before accepting real data. Model monetary amounts in currency minor units, localise labels and store instants in UTC with display zones selected by users.
