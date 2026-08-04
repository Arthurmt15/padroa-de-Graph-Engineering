import crypto from "node:crypto";
import type { Edge, Properties } from "../types.js";

export class EdgeBuilder {
  private id: string = crypto.randomUUID();
  private source: string = "";
  private target: string = "";
  private label: string = "RELATES_TO";
  private properties: Properties = {};

  static create(): EdgeBuilder {
    return new EdgeBuilder();
  }

  withId(id: string): this {
    this.id = id;
    return this;
  }

  withSource(source: string): this {
    this.source = source;
    return this;
  }

  withTarget(target: string): this {
    this.target = target;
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

  build(): Edge {
    return {
      id: this.id,
      source: this.source,
      target: this.target,
      label: this.label,
      properties: this.properties,
    };
  }
}
