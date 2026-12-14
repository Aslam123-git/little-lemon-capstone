import React, { useState } from "react";
import { Link } from "react-router-dom";
const dishes = [
  [
    "salad",
    "Citrus salad",
    "12.50",
    "Starters",
    "Peppery greens, red onion and citrus tossed in a bright lemon dressing.",
  ],
  [
    "bread",
    "Bruschetta",
    "8.50",
    "Starters",
    "Grilled country bread topped with ripe tomatoes, fresh basil and olive oil.",
  ],
  [
    "pasta",
    "Wild mushroom tagliatelle",
    "19.00",
    "Mains",
    "Silky ribbons of pasta with sautéed mushrooms, garlic and Parmesan.",
  ],
  [
    "salmon",
    "Seared salmon",
    "24.00",
    "Mains",
    "Crisp-skinned salmon with wilted greens and lemon butter.",
  ],
  [
    "pizza",
    "Garden pizza",
    "18.00",
    "Mains",
    "A thin, blistered crust with mozzarella, vegetables and fresh herbs.",
  ],
  [
    "dessert",
    "Chocolate sundae",
    "9.00",
    "Dessert",
    "Warm chocolate brownie, vanilla ice cream and salted caramel.",
  ],
];
export function Menu({ home = false }) {
  const [filter, set] = useState("All");
  const visible = home
    ? dishes.slice(0, 3)
    : dishes.filter((d) => filter === "All" || d[3] === filter);
  return (
    <section className="wrap section">
      <div className="line">
        {home ? (
          <>
            <h2>This week’s specials</h2>
            <Link className="more" to="/menu">
              View full menu <span aria-hidden="true">↗</span>
            </Link>
          </>
        ) : (
          <h1>Our menu</h1>
        )}
      </div>
      {!home && (
        <div className="filters">
          {["All", "Starters", "Mains", "Dessert"].map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
              {f}
            </button>
          ))}
        </div>
      )}
      <div className="cards">
        {visible.map(([pic, name, price, , desc]) => (
          <article key={pic}>
            <img src={"./" + pic + ".webp"} alt={name} />
            <div className="line">
              <h3>{name}</h3>
              <b>{"$" + price}</b>
            </div>
            <p>{desc}</p>
          </article>
        ))}
      </div>
      {!home && (
        <Link className="btn" to="/book">
          Reserve a table
        </Link>
      )}
    </section>
  );
}
export function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap split">
          <div>
            <div className="eyebrow">Mediterranean kitchen</div>
            <h1>Little Lemon</h1>
            <em>Chicago</em>
            <p>
              We’re a family-owned Mediterranean restaurant serving traditional
              recipes with a modern twist.
            </p>
            <Link className="btn" to="/book">
              Reserve a table <span aria-hidden="true">→</span>
            </Link>
          </div>
          <figure>
            <img
              src="./hero.webp"
              alt="A rustic board of grilled chicken, salad and bread"
            />
            <svg aria-hidden="true" viewBox="0 0 80 80">
              <path
                d="M15 37L21 8M33 45L56 20M42 62L72 57"
                stroke="#f4ce14"
                strokeLinecap="round"
                strokeWidth="6"
              />
            </svg>
          </figure>
        </div>
      </section>
      <Menu home />
      <Story home />
    </>
  );
}
export function Story({ home = false }) {
  const Heading = home ? "h2" : "h1";
  return (
    <section className="story">
      <div className="wrap split">
        <img
          src="./story.webp"
          alt="Sunset over a Mediterranean waterfront terrace"
        />
        <div>
          <div className="eyebrow">Our story</div>
          <Heading>From Italy to Chicago</Heading>
          <p>
            Brothers Mario and Adrian started Little Lemon to bring the flavors
            of their childhood to Chicago. Mario cooks the family recipes, while
            Adrian draws on his travels around the Mediterranean to give the
            menu a new twist.
          </p>
          <Link to="/menu" className="more">
            Explore our menu →
          </Link>
        </div>
      </div>
    </section>
  );
}
