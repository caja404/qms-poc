'use client'

import type { MenuItem, CartItem } from '@/types'

const MENU_ITEMS: MenuItem[] = [
  { id: 1, name: 'Smash Double',        price: 120, category: 'Burgers',  image: '/menu/burger.jpg',   tagline: 'Two smashed patties, house sauce' },
  { id: 4, name: 'Crispy Chicken',      price: 130, category: 'Burgers',  image: '/menu/chicken.jpg',  tagline: 'Buttermilk-fried, golden crust' },
  { id: 2, name: 'Regular Fries',       price: 60,  category: 'Sides',    image: '/menu/fries.jpg',    tagline: 'Sea-salted, skin-on' },
  { id: 3, name: 'Large Fries',         price: 80,  category: 'Sides',    image: '/menu/fries.jpg',    tagline: 'The serious portion' },
  { id: 5, name: 'Fountain Soda',       price: 45,  category: 'Drinks',   image: '/menu/soda.jpg',     tagline: 'Ice-cold, free refills in-store' },
  { id: 6, name: 'Large Soda',          price: 65,  category: 'Drinks',   image: '/menu/soda.jpg',     tagline: 'The big cup' },
  { id: 7, name: 'Bottled Water',       price: 30,  category: 'Drinks',   image: '/menu/water.jpg',    tagline: '500ml, still' },
  { id: 8, name: 'Soft Serve',          price: 50,  category: 'Desserts', image: '/menu/icecream.jpg', tagline: 'Vanilla–strawberry swirl' },
]

export { MENU_ITEMS }

interface MenuGridProps {
  cart: CartItem[]
  onAdd: (item: MenuItem) => void
  onRemove: (id: number) => void
}

export function MenuGrid({ cart, onAdd, onRemove }: MenuGridProps) {
  const categories = [...new Set(MENU_ITEMS.map((i) => i.category))]

  return (
    <div className="space-y-9">
      {categories.map((cat) => {
        const items = MENU_ITEMS.filter((i) => i.category === cat)
        return (
          <section key={cat} aria-label={cat}>
            <div className="flex items-baseline gap-2.5 mb-3.5 px-0.5">
              <h2 className="text-lg font-extrabold tracking-tight text-crave-ink">{cat}</h2>
              <span className="text-xs font-semibold text-faint">{items.length}</span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {items.map((item) => {
                const inCart = cart.find((c) => c.id === item.id)
                const qty = inCart?.qty ?? 0
                return (
                  <div
                    key={item.id}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl bg-surface transition-all duration-200 ${
                      qty > 0
                        ? 'ring-2 ring-flame shadow-md'
                        : 'ring-1 ring-line-subtle shadow-sm hover:shadow-md hover:-translate-y-0.5'
                    }`}
                  >
                    {/* Photo — tapping it adds to the order */}
                    <button
                      onClick={() => onAdd(item)}
                      aria-label={`Add ${item.name} to order`}
                      className="relative block aspect-[5/4] w-full overflow-hidden focus-flame"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      {qty > 0 && (
                        <span className="absolute top-2 left-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-flame px-1.5 text-xs font-black text-white shadow-flame tabular-nums animate-pop-in">
                          {qty}
                        </span>
                      )}
                    </button>

                    {/* Detail + controls */}
                    <div className="flex flex-1 flex-col p-3">
                      <h3 className="font-bold text-crave-ink text-sm leading-tight">{item.name}</h3>
                      {item.tagline && (
                        <p className="mt-0.5 text-xs text-muted leading-snug line-clamp-2">{item.tagline}</p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-crave-ink tabular-nums">₱{item.price}</span>
                        {qty > 0 ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onRemove(item.id)}
                              aria-label={`Remove one ${item.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line text-secondary hover:bg-subtle text-lg font-bold leading-none focus-flame"
                            >
                              −
                            </button>
                            <span className="w-5 text-center text-sm font-black text-crave-ink tabular-nums">{qty}</span>
                            <button
                              onClick={() => onAdd(item)}
                              aria-label={`Add one ${item.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl bg-flame text-white hover:bg-flame-hover text-lg font-bold leading-none focus-flame"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => onAdd(item)}
                            aria-label={`Add ${item.name} to order`}
                            className="flex h-9 items-center gap-1 rounded-xl bg-crave-ink px-3 text-sm font-bold text-white hover:bg-flame transition-colors focus-flame"
                          >
                            <span className="text-base leading-none">+</span> Add
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
