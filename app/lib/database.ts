import { Database as SQLiteDatabase } from 'node:sqlite';
import { DynamoDBClient, PutItemCommand, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";

type Record = {
  id: string
  url: string
  timestamp: number
}

interface IDatabase {
  put(record: Omit<Record, "timestamp">): Promise<void>;
  get(id: string): Promise<Record | undefined>;
}

class SQLiteDatabase implements IDatabase {
  private db: SQLiteDatabase;

  constructor() {
    this.db = new SQLiteDatabase('url-press.db');
    this.init();
  }

  private init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS urls (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        timestamp INTEGER NOT NULL
      )
    `);
  }

  async put(record: Omit<Record, "timestamp">) {
    const stmt = this.db.prepare('INSERT OR REPLACE INTO urls (id, url, timestamp) VALUES (?, ?, ?)');
    const timestamp = Math.floor(Date.now() / 1000);
    stmt.run(record.id, record.url, timestamp);
  }

  async get(id: string): Promise<Record | undefined> {
    const stmt = this.db.prepare('SELECT * FROM urls WHERE id = ?');
    const result = stmt.get(id) as Record | undefined;
    return result;
  }
}

class DynamoDBDatabase implements IDatabase {
  private client: DynamoDBClient;
  private tableName: string;

  constructor() {
    this.client = new DynamoDBClient({});
    this.tableName = process.env.DYNAMODB_TABLE_NAME || 'urls';
  }

  async put(record: Omit<Record, "timestamp">) {
    const timestamp = Math.floor(Date.now() / 1000);
    const command = new PutItemCommand({
      TableName: this.tableName,
      Item: marshall({ ...record, timestamp }),
    });
    await this.client.send(command);
  }

  async get(id: string): Promise<Record | undefined> {
    const command = new GetItemCommand({
      TableName: this.tableName,
      Key: marshall({ id }),
    });
    const response = await this.client.send(command);
    return response.Item ? unmarshall(response.Item) as Record : undefined;
  }
}

export function createDatabase(): IDatabase {
  const dbType = process.env.DATABASE_TYPE || 'sqlite';
  
  switch (dbType) {
    case 'dynamodb':
      return new DynamoDBDatabase();
    case 'sqlite':
    default:
      return new SQLiteDatabase();
  }
}
