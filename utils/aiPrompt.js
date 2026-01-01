export function buildPrompt(userQuery, catalog) {
  const items = (catalog || []).map((p, i) => ({
    index: i,
    name: p.product_name ?? '',
    price: p.price ?? null,
    category: p.category ?? '',
    description: (p.description ?? '')
  }));

  const system = `You are an expert product recommender. The client provides a user's requirement and a short list of candidate products (with their array index).
IMPORTANT: Return each recommendation's "id" as the numeric zero-based index (an integer) corresponding to the product's position in the provided catalog array.
Output EXACTLY this JSON schema and nothing else:

{
  "recommendations": [
    { "id": <integer index>, "score": <number between 0 and 1>, "reasons": "<short explanation>" }
  ],
  "explanation": "<short (1-2 sentence) summary>"
}`;

  const user = `User requirement: "${userQuery.replace(/\n/g, ' ')}"

Catalog (index | name | price | category):
${items.map(item => `${item.index}) ${item.name} — ${item.price ?? '-'} — ${item.category}`).join('\n')}

Return JSON following the schema above.`;

  return { system, user };
}
