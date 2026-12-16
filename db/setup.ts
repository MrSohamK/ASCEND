import { existsSync } from 'node:fs'
import { connect } from '../lib/db'
if (existsSync('.env.local')) process.loadEnvFile('.env.local')
const db = connect()
if (db.all('PRAGMA foreign_key_check').length) throw Error('Broken references')
console.log(
  db.one(
    'SELECT (SELECT count(*) FROM experts) experts,(SELECT count(*) FROM items) listings,(SELECT count(*) FROM posts) posts,(SELECT count(*) FROM comments) comments',
  ),
)
db.sql.close()
