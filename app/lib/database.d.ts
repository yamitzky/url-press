import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { Database as SQLiteDatabase } from "sqlite3";

export interface Record {
  id: string;
  url: string;
  timestamp: number;
}

export interface IDatabase {
  put(record: Omit<Record, "timestamp">): Promise<void>;
  get(id: string): Promise<Record | undefined>;
}

export function createDatabase(): IDatabase;

export class DynamoDBDatabase implements IDatabase {
  client: DynamoDBClient;
  tableName: string;
  constructor();
  put(record: Omit<Record, "timestamp">): Promise<void>;
  get(id: string): Promise<Record | undefined>;
}

export class SQLiteDatabase implements IDatabase {
  private db: SQLiteDatabase;
  constructor();
  private init(): void;
  put(record: Omit<Record, "timestamp">): Promise<void>;
  get(id: string): Promise<Record | undefined>;
}
