import type { FieldErrors, FieldValues, Resolver } from "react-hook-form"

type SafeParseIssue = {
  path: PropertyKey[]
  code: string
  message: string
}

type SafeParseSchema<TFieldValues extends FieldValues> = {
  safeParse: (
    values: unknown,
  ) =>
    | {
        success: true
        data: TFieldValues
      }
    | {
        success: false
        error: {
          issues: SafeParseIssue[]
        }
      }
}

export function zodFormResolver<TFieldValues extends FieldValues>(
  schema: SafeParseSchema<TFieldValues>,
): Resolver<TFieldValues> {
  return async (values) => {
    const result = schema.safeParse(values)

    if (result.success) {
      return {
        values: result.data,
        errors: {},
      }
    }

    const errors = result.error.issues.reduce<FieldErrors<TFieldValues>>(
      (fieldErrors, issue) => {
        const fieldName = issue.path[0] as keyof TFieldValues | undefined

        if (fieldName && !fieldErrors[fieldName]) {
          fieldErrors[fieldName] = {
            type: issue.code,
            message: issue.message,
          } as FieldErrors<TFieldValues>[keyof TFieldValues]
        }

        return fieldErrors
      },
      {},
    )

    return {
      values: {},
      errors,
    }
  }
}
