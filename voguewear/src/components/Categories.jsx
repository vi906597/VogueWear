
import React from "react";
import "./Categories.css";

function Categories() {
  const categories = [
    {
      name: "Men's Fashion",
      description: "Discover the Best",
      button: "Shop Men",
      image:
        "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600",
      link: "/men",
      className: "men-card",
    },
    {
      name: "Women's Fashion",
      description: "Elegant & Trendy",
      button: "Shop Women",
      image:
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600",
      link: "/women",
      className: "women-card",
    },
    {
      name: "Kids Fashion",
      description: "Stylish for Little Ones",
      button: "Shop Kids",
      image:
        "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600",
      link: "/kids",
      className: "kids-card",
    },
    {
      name: "Accessories",
      description: "Complete Your Look",
      button: "Shop Now",
      image:
        "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600",
      link: "/accessories",
      className: "accessories-card",
    },
  ];

  return (
    <section className="categories-section" id="categories">

      <div className="categories-container">

        {categories.map((category) => (
          <div
            className={`category-card ${category.className}`}
            key={category.name}
          >

            <img
              src={category.image}
              alt={category.name}
            />

            <div className="category-content">

              <h2>{category.name}</h2>

              <p>{category.description}</p>

              <a href={category.link}>
                {category.button} →
              </a>

            </div>

          </div>
        ))}

      </div>

    </section>
  );
}

export default Categories;
