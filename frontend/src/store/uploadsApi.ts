import { baseApi } from "./api";

export type UploadFolder = "events" | "artists" | "venues";

export interface UploadImageResponse {
  url: string;
  key: string;
}

export interface UploadImageArgs {
  file: File;
  folder?: UploadFolder;
}

export interface UploadImageFromUrlArgs {
  url: string;
  folder?: UploadFolder;
}

export const uploadsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    uploadImage: build.mutation<UploadImageResponse, UploadImageArgs>({
      query: ({ file, folder = "events" }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        return {
          url: "/uploads",
          method: "POST",
          data: formData,
        };
      },
    }),

    uploadImageFromUrl: build.mutation<UploadImageResponse, UploadImageFromUrlArgs>({
      query: ({ url, folder = "events" }) => ({
        url: "/uploads/from-url",
        method: "POST",
        data: { url, folder },
      }),
    }),
  }),
});

export const { useUploadImageMutation, useUploadImageFromUrlMutation } = uploadsApi;
