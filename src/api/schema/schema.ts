import { z } from "zod";
import type { ConvertKeysToCamelCaseResult } from "../../lib";
import type { CloudFileDTO } from "./cloud-file";

export type YandexProfileDTO = {
  id?: string | number;
  login?: string;
  display_name?: string;
  real_name?: string;
  default_email?: string;
  emails?: string[];
};

export const yandexProfileDTOSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  login: z.string().optional(),
  display_name: z.string().optional(),
  real_name: z.string().optional(),
  default_email: z.string().optional(),
  emails: z.array(z.string()).optional(),
});

export namespace YandexSvcScheme {
  export namespace Profile {
    export type Response = YandexProfileDTO;
    export type Result = ConvertKeysToCamelCaseResult<Response>;
  }
}

/* ---------- DTO ---------- */

export type CloudLinkDTO = {
  href: string;
  method?: "GET" | "PUT";
  templated?: boolean;
  operation_id?: string;
};

export const cloudLinkDTOSchema = z.object({
  href: z.string().url(),
  method: z.enum(["GET", "PUT"]).optional(),
  templated: z.boolean().optional(),
  operation_id: z.string().optional(),
});

export const diskErrorDTOSchema = z.object({
  error: z.string(),
  description: z.string().optional(),
  message: z.string().optional(),
});

/* ---------- схема сервиса ---------- */

export namespace DiskSvcScheme {
  export namespace UploadLink {
    export interface Request {
      path: string;
      overwrite?: boolean;
    }
    export type Response = CloudLinkDTO;
    export type Result = ConvertKeysToCamelCaseResult<Response>;
  }

  export namespace DownloadLink {
    export interface Request {
      path: string;
    }
    export type Response = CloudLinkDTO;
    export type Result = ConvertKeysToCamelCaseResult<Response>;
  }

  export namespace File {
    export type Response = CloudFileDTO;
    export type Result = ConvertKeysToCamelCaseResult<Response>;
  }

  export namespace UploadFile {
    export interface Request {
      words: unknown[];
      folders: string[];
      updatedAt: number;
    }
    export type Response = CloudFileDTO;
    export type Result = ConvertKeysToCamelCaseResult<Response>;
  }

  export namespace DeleteFile {
    export interface Request {
      path: string;
    }
    export type Response = void;
    export type Result = void;
  }
}
