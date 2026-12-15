// "Recently viewed" products, kept in this browser only (localStorage), newest first.
// Stored in the same shape as a catalog card, so ProductCard can show them.

const KEY = 'umtech-recent';
const MAX = 8;

export function getRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Remembers a product page; one entry per listing (the option seen last wins). */
export function addRecent(product) {
  const card = {
    groupId: product.groupId ?? -product.id,
    productId: product.id,
    name: product.optionType === 'DEVICE' ? product.name : product.groupName ?? product.name,
    categoryId: product.category.id,
    optionType: 'NONE',
    optionCount: 1,
    price: product.price,
    fromPrice: false,
    inStock: product.stockQuantity > 0,
    imageUrl: product.imageUrl,
    color: product.optionType === 'COLOR' ? product.optionName : product.color,
  };
  const list = [card, ...getRecent().filter((c) => c.groupId !== card.groupId)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage full or disabled: the feature simply stays empty
  }
}
