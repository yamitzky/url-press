import { Database as NodeSQLiteDatabase } from 'node:sqlite'
// Currently, DynamoDB is supported
import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand
} from "@aws-sdk/client-dynamodb"

type Record = {
  id: string
  url: string
  timestamp: number
}

interface IDatabase {
  put(record: Omit<Record, "timestamp">): Promise<void>;
  get(id: string): Promise<Record | undefined>;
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

export class DynamoDBDatabase {
  client: DynamoDBClient
  tableName: string

  constructor() {
    const config: any = {
      region: process.env.AWS_DEFAULT_REGION || "us-east-1"
    }

    // Support for local DynamoDB
    if (process.env.DYNAMODB_ENDPOINT) {
      config.endpoint = process.env.DYNAMODB_ENDPOINT
      config.credentials = {
        accessKeyId: "LOCAL",
        secretAccessKey: "LOCAL"
      }
    }

    this.client = new DynamoDBClient(config)
    this.tableName = process.env.DYNAMO_TABLE_NAME || "url-press"
  }

  async put(record: Omit<Record, "timestamp">) {
    const dbParams = {
      TableName: this.tableName,
      Item: {
        id: { S: record.id },
        url: { S: record.url },
        timestamp: { N: (Date.now() / 1000).toString() }
      }
    }
    await this.client.send(new PutItemCommand(dbParams))
  }

  async get(id: string): Promise<Record | undefined> {
    const dbParams = {
      TableName: this.tableName,
      Key: { id: { S: id } }
    }
    const result = await this.client.send(new GetItemCommand(dbParams))
    if (result.Item?.url?.S) {
      return {
        id: result.Item.id.S!,
        url: result.Item.url.S!,
        timestamp: Number(result.Item.timestamp.N!)
      }
    }
  }
}




class SQLiteDatabase implements IDatabase {
  private db: NodeSQLiteDatabase;

  constructor() {
    this.db = new NodeSQLiteDatabase('url-press.db');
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
