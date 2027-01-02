/** The address of the card, plain or with a business on its screen. */
export const cardPath = (name: string) => (name ? `/card?${new URLSearchParams({ name })}` : "/card");
