class Model {
  async getAll() {
    const res = await fetch("/items");
    return await res.json();
  }

  async saveAll(items) {
    await fetch("/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(items)
    });
  }
}

class View {
  constructor() {
    this.list = document.getElementById("list");
    this.modal = document.getElementById("modal");
    this.addBtn = document.querySelector(".add-btn");
    this.saveBtn = document.getElementById("saveBtn");
    this.closeBtn = document.getElementById("closeModal");
    this.titleInput = document.getElementById("title");
    this.linkInput = document.getElementById("link");
    this.defaultImage = "/default.png"; // твоя картинка
  }

  bindOpenModal() {
    this.addBtn.onclick = () => (this.modal.style.display = "flex");
    this.closeBtn.onclick = () => (this.modal.style.display = "none");
    window.onclick = (e) => { if (e.target === this.modal) this.modal.style.display = "none"; };
  }

  bindSave(handler) {
    this.saveBtn.onclick = async () => {
      const title = this.titleInput.value.trim();
      const link = this.linkInput.value.trim();
      if (!title && !link) return;
      await handler({ title: title || "Без названия", link });
      this.titleInput.value = "";
      this.linkInput.value = "";
      this.modal.style.display = "none";
    };
  }

  render(items, updateHandler, deleteHandler) {
    this.list.innerHTML = "";
    items.forEach((data, index) => {
      const item = document.createElement("div");
      item.className = "item " + (data.status || "");
      item.style.setProperty("--delay", `${index * 40}ms`);
      item.style.display = "flex"; // горизонтальная карточка
      item.style.width = "100%";

      const img = document.createElement("img");
      img.src = data.image || this.defaultImage;
      img.className = "thumb";
      img.style.width = "120px";
      img.style.height = "160px";
      img.style.objectFit = "cover";
      img.style.borderRadius = "8px";

      const content = document.createElement("div");
      content.className = "item-content";
      content.style.flex = "1";
      content.style.display = "flex";
      content.style.flexDirection = "column";
      content.style.gap = "8px";

      const title = document.createElement("h3");
      title.textContent = data.title;

      const actions = document.createElement("div");
      actions.className = "actions";
      actions.style.marginTop = "auto";

      const select = document.createElement("select");
      select.innerHTML = `
        <option value="">— Статус —</option>
        <option value="watched">Просмотрено</option>
        <option value="want">Посмотрел бы</option>
      `;
      select.value = data.status || "";
      select.onchange = () => updateHandler(index, { ...data, status: select.value });

      const goBtn = document.createElement("button");
      goBtn.className = "small-btn go";
      goBtn.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i>';
      goBtn.disabled = !data.link;
      if (data.link) goBtn.onclick = () => window.open(data.link, "_blank");

      const delBtn = document.createElement("button");
      delBtn.className = "small-btn del";
      delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
      delBtn.onclick = () => deleteHandler(index);

      actions.appendChild(select);
      actions.appendChild(goBtn);
      actions.appendChild(delBtn);

      content.appendChild(title);
      content.appendChild(actions);

      item.appendChild(img);
      item.appendChild(content);

      this.list.appendChild(item);
    });
  }
}

class Presenter {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this.items = [];
    this.init();
  }

  async init() {
    this.items = await this.model.getAll();
    this.view.render(this.items, this.updateItem.bind(this), this.deleteItem.bind(this));
    this.view.bindOpenModal();
    this.view.bindSave(this.addItem.bind(this));
  }

  async addItem(item) {
    if (item.link) {
      try {
        const res = await fetch(`/preview?url=${encodeURIComponent(item.link)}`);
        const data = await res.json();
        item.image = data.image || this.view.defaultImage;
      } catch {
        item.image = this.view.defaultImage;
      }
    } else {
      item.image = this.view.defaultImage;
    }

    this.items.push(item);
    await this.model.saveAll(this.items);
    this.view.render(this.items, this.updateItem.bind(this), this.deleteItem.bind(this));
  }

  async updateItem(index, newItem) {
    this.items[index] = newItem;
    await this.model.saveAll(this.items);
    this.view.render(this.items, this.updateItem.bind(this), this.deleteItem.bind(this));
  }

  async deleteItem(index) {
    this.items.splice(index, 1);
    await this.model.saveAll(this.items);
    this.view.render(this.items, this.updateItem.bind(this), this.deleteItem.bind(this));
  }
}

new Presenter(new Model(), new View());



