import crypto from "node:crypto";
import type { Node, Properties } from "../types.js";

export class NodeBuilder {
  private id: string = crypto.randomUUID();
  private label: string = "";
  private properties: Properties = {};

  static create(): NodeBuilder {
    return new NodeBuilder();
  }

  withId(id: string): this {
    this.id = id;
    return this;
  }

  withLabel(label: string): this {
    this.label = label;
    return this;
  }

  withProperties(properties: Properties): this {
    this.properties = properties;
    return this;
  }

  withProperty(key: string, value: unknown): this {
    this.properties[key] = value;
    return this;
  }

  build(): Node {
    return { id: this.id, label: this.label, properties: this.properties };
  }
}
