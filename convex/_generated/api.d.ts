/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auditLog from "../auditLog.js";
import type * as categories from "../categories.js";
import type * as debug from "../debug.js";
import type * as export_ from "../export.js";
import type * as import_ from "../import.js";
import type * as importHelpers from "../importHelpers.js";
import type * as items from "../items.js";
import type * as myFunctions from "../myFunctions.js";
import type * as permissions from "../permissions.js";
import type * as reports from "../reports.js";
import type * as stockMovements from "../stockMovements.js";
import type * as warehouses from "../warehouses.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auditLog: typeof auditLog;
  categories: typeof categories;
  debug: typeof debug;
  export: typeof export_;
  import: typeof import_;
  importHelpers: typeof importHelpers;
  items: typeof items;
  myFunctions: typeof myFunctions;
  permissions: typeof permissions;
  reports: typeof reports;
  stockMovements: typeof stockMovements;
  warehouses: typeof warehouses;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
