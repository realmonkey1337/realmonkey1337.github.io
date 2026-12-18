const $ = (s) => document.querySelector(s);
const money = (n) => n.toLocaleString("ru-RU") + " ₽";

/*menu*/
const toggle = $(".nav-toggle");
const nav = $("#main-nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

/*top*/
const up = document.createElement("button");
up.type = "button";
up.className = "to-top";
up.textContent = "↑ Наверх";
up.hidden = true;
up.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "instant" }));
document.body.append(up);
window.addEventListener("scroll", () => (up.hidden = window.scrollY < 300), { passive: true });

/*cards*/
const card = (s) => `<li class="service-card">
  <img src="img/${s.id}.jpg" alt="${s.title}" loading="lazy">
  <div class="service-body">
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    <div class="service-foot">
      <p class="price">от ${s.price} ₽<span>/м²</span></p>
      <button class="link-btn" type="button" data-id="${s.id}">Подробнее <span aria-hidden="true">→</span></button>
    </div>
  </div>
</li>`;
if ($("#popular")) $("#popular").innerHTML = SERVICES.slice(0, 3).map(card).join("");

/*filter*/
const draw = () => {
  const words = $("#q").value.toLowerCase().split(/\s+/).filter(Boolean);
  const cat = $("#cat").value;
  const found = SERVICES.filter(
    (s) =>
      (!cat || s.cat === cat) &&
      words.every((w) => (s.title + " " + s.text).toLowerCase().includes(w)),
  );
  $("#count").textContent = found.length
    ? `Найдено услуг: ${found.length}`
    : "Ничего не найдено. Измените запрос.";
  $("#list").innerHTML = found.map(card).join("");
};
if ($("#filters")) {
  $("#filters").addEventListener("input", draw);
  $("#filters").addEventListener("submit", (e) => e.preventDefault());
  draw();
}

/*calc*/
if ($("#calc-form")) {
  $("#type").innerHTML = SERVICES.filter((s) => s.id !== "windows")
    .map((s) => `<option value="${s.price}">${s.title}</option>`)
    .join("");
  const calc = () => {
    const area = Number($("#area").value);
    const ok = area >= 20 && area <= 500;
    const sum = $("#type").value * area + ($("#windows").checked ? 1500 : 0);
    $("#total").textContent = ok ? money(sum) : "20–500 м²";
  };
  $("#calc-form").addEventListener("input", calc);
  $("#calc-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const area = Number($("#area").value);
    if (!(area >= 20 && area <= 500)) return $("#area").focus();
    const type = $("#type").selectedOptions[0].text;
    const windows = $("#windows").checked ? ", с окнами" : "";
    openOrder(`${type}, ${area} м²${windows} — ${$("#total").textContent}`);
  });
  calc();
}

/*dialog*/
const openDialog = (title, text) => {
  const d = document.createElement("dialog");
  d.innerHTML = `<h3>${title}</h3><p>${text}</p>
    <form method="dialog" class="form-actions"><button class="btn btn-primary" value="order">Заказать</button><button class="btn btn-ghost">Закрыть</button></form>`;
  d.addEventListener("close", () => {
    const wantsOrder = d.returnValue === "order";
    d.remove();
    if (wantsOrder) openOrder(title);
  });
  document.body.append(d);
  d.showModal();
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-id]");
  if (!b) return;
  const s = SERVICES.find((x) => x.id === b.dataset.id);
  openDialog(s.title, `${s.text} Стоимость от ${s.price} ₽ за м².`);
});

/*news*/
if ($("#news")) {
  $("#news").innerHTML = NEWS.map(
    (n, i) => `<article class="news-item">
    <span class="news-index" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
    <div>
      <h2>${n.title}</h2>
      <p>${n.text}</p>
    </div>
  </article>`,
  ).join("");
}

/*cleaner*/
if ($("#workers")) {
  const chosen = $("#chosen");
  const order = $("#to-order");
  document.querySelectorAll("#workers .person").forEach((person) => {
    const input = person.querySelector("input");
    input.addEventListener("change", () => {
      document.querySelectorAll("#workers .person").forEach((p) => {
        p.classList.toggle("is-chosen", p === person);
        p.querySelector(".person-pick").textContent = p === person ? "Выбрано" : "Выбрать";
      });
      chosen.innerHTML = `Выбран клинер: <strong>${input.value}</strong> — ${input.dataset.spec}`;
      order.hidden = false;
      try {
        sessionStorage.setItem("cleaner", `${input.value} — ${input.dataset.spec}`);
      } catch (e) {
        /* storage may be blocked */
      }
    });
  });
}

/*order-dialog*/
document.body.insertAdjacentHTML(
  "beforeend",
  `<dialog id="order" aria-labelledby="order-title">
  <button type="button" class="dialog-close" aria-label="Закрыть">×</button>
  <h3 id="order-title">Заказать уборку</h3>
  <p>Оставьте контакты — мы свяжемся и подтвердим время.</p>
  <form id="order-form" novalidate>
    <div class="form-row"><label for="name">Ваше имя</label>
      <input type="text" id="name" autocomplete="name" placeholder="Как к вам обращаться">
      <p class="field-error" id="name-error" hidden>Укажите имя</p></div>
    <div class="form-row"><label for="phone">Телефон</label>
      <input type="tel" id="phone" autocomplete="tel" placeholder="+7 900 000-00-00">
      <p class="field-error" id="phone-error" hidden>Введите номер из 11 цифр</p></div>
    <div class="form-row"><label for="msg">Адрес и пожелания</label>
      <textarea id="msg" placeholder="Улица, дом, квартира, удобный день"></textarea>
      <p class="field-error" id="msg-error" hidden>Напишите адрес</p></div>
    <button class="btn btn-primary" type="submit">Отправить заявку</button>
    <p class="form-ok" id="ok" role="status"></p>
  </form>
</dialog>`,
);
const openOrder = (about = "") => {
  let cleaner = "";
  try {
    cleaner = sessionStorage.getItem("cleaner") || "";
  } catch (e) {
    /* storage may be blocked */
  }
  $("#ok").textContent = "";
  const lines = [about, cleaner && `Клинер: ${cleaner}`].filter(Boolean);
  $("#order-form").dataset.extra = lines.join(". ");
  $("#order-extra")?.remove();
  if (lines.length)
    $("#order-form").insertAdjacentHTML(
      "afterbegin",
      `<p class="pick-note" id="order-extra">${lines.join("<br>")}</p>`,
    );
  $("#order").showModal();
};
$("#order .dialog-close").addEventListener("click", () => $("#order").close());
document.addEventListener("click", (e) => {
  if (!e.target.closest('a[href="#order"]')) return;
  e.preventDefault();
  openOrder();
});
if (location.hash === "#order") openOrder();

/*valid*/
const check = (el, bad) => {
  el.classList.toggle("is-invalid", bad);
  const err = $(`#${el.id}-error`);
  if (err) err.hidden = !bad;
  return bad;
};
const save = (key, item) => {
  try {
    const all = JSON.parse(localStorage.getItem(key) || "[]");
    all.push(item);
    localStorage.setItem(key, JSON.stringify(all));
    return all.length;
  } catch (e) {
    return null;
  }
};

/*order*/
const order = $("#order-form");
if (order) {
  order.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#name"),
      phone = $("#phone"),
      msg = $("#msg");
    const bad = [
      check(name, !name.value.trim()),
      check(phone, phone.value.replace(/\D/g, "").length !== 11),
      check(msg, msg.value.trim().length < 5),
    ].includes(true);
    if (bad) return order.querySelector(".is-invalid").focus();
    const no = save("orders", {
      name: name.value,
      phone: phone.value,
      text: msg.value,
      extra: order.dataset.extra,
    });
    order.reset();
    $("#ok").textContent = no
      ? `Спасибо! Заявка №${no} оформлена.`
      : "Браузер запретил сохранение. Попробуйте ещё раз.";
  });
  order.addEventListener("reset", () => {
    order.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    order.querySelectorAll(".field-error").forEach((el) => (el.hidden = true));
    $("#ok").textContent = "";
  });
}

/*sub*/
const sub = $("#sub-form");
if (sub) {
  sub.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#sub-email");
    if (check(email, !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value))) return;
    save("subs", email.value);
    sub.reset();
    $("#sub-ok").textContent = "Вы подписаны на акции.";
  });
}
