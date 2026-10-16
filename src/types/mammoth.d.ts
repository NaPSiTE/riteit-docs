declare module 'mammoth' {
  export interface ConversionResult {
    value: string;
    messages: Array<{ type: string; message: string }>;
  }

  export function convertToHtml(
    input: { arrayBuffer?: ArrayBuffer; buffer?: Buffer; path?: string },
    options?: Record<string, unknown>
  ): Promise<ConversionResult>;

  export function extractRawText(
    input: { arrayBuffer?: ArrayBuffer; buffer?: Buffer; path?: string }
  ): Promise<ConversionResult>;
}
