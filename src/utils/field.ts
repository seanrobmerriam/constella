import type { AstroGlobal } from "astro";
import { slotContent } from "./slots";
import { uid } from "./unique-ids";

type FieldOptions = {
    /** The consumer's `id` for the control, if any. */
    id?: string | null;
    /** Description text from the `description` prop. */
    description?: string;
    /** Error text from the `error` prop. */
    error?: string;
    /** Marks the field invalid without a message. */
    invalid?: boolean;
    /** The consumer's `aria-describedby`, kept ahead of the generated IDs. */
    describedBy?: string | null;
};

/**
 * Work out the IDs and ARIA wiring shared by the form field components.
 *
 * The `description` and `error` slots take precedence over the props of the same name.
 * Their wrappers render only when populated, and their IDs follow the consumer's
 * `aria-describedby` so nothing the consumer passes is lost.
 */
export async function fieldParts(astro: Pick<AstroGlobal, "locals" | "slots">, prefix: string, options: FieldOptions) {
    const controlId = options.id || uid(astro.locals, prefix);
    const descriptionHtml = await slotContent(astro.slots, "description");
    const errorHtml = await slotContent(astro.slots, "error");
    const hasDescription = Boolean(descriptionHtml || options.description);
    const hasError = Boolean(errorHtml || options.error);
    const descriptionId = hasDescription ? `${controlId}-description` : undefined;
    const errorId = hasError ? `${controlId}-error` : undefined;
    const describedBy = [options.describedBy, descriptionId, errorId].filter(Boolean).join(" ") || undefined;

    return {
        controlId,
        descriptionId,
        descriptionHtml,
        errorId,
        errorHtml,
        describedBy,
        invalid: hasError || Boolean(options.invalid),
    };
}
