import 'graphql-upload';

declare module 'graphql-upload' {
  interface FileUpload {
    filename: string;
    mimetype: string;
    encoding: string;
    createReadStream: () => NodeJS.ReadableStream;
  }
}
