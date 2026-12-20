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
  }
}
