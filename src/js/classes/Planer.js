export class Planer {
  constructor(planerSelector) {
    this.planer = document.querySelector(planerSelector);
    this.cardCounter = 0;
    this.draggedCard = null;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dropIndicator = null;
  }

  init() {
    const desks = this.planer.querySelectorAll(".collumn");
    desks.forEach((desk) => this.activateControls(desk));
  }

  activateControls(desk) {
    const addBtn = desk.querySelector(".add-btn");
    const cancelBtn = desk.querySelector(".cancel-btn");
    const okBtn = desk.querySelector(".ok-btn");
    const textarea = desk.querySelector(".new-card-textarea");
    const parent = desk.querySelector(".cards-container");
    const addCard = desk.querySelector(".new-card");

    addBtn.addEventListener("click", () => {
      addCard.classList.remove("_hidden");
      cancelBtn.classList.remove("_hidden");
    });

    cancelBtn.addEventListener("click", () => {
      addCard.classList.add("_hidden");
      cancelBtn.classList.add("_hidden");
      textarea.value = "";
    });

    okBtn.addEventListener("click", () => {
      if (textarea.value.trim() === "") return;
      this.addCard(parent, textarea.value.trim());
      addCard.classList.add("_hidden");
      cancelBtn.classList.add("_hidden");
      textarea.value = "";
    });
  }

  createCard(cardText) {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.id = this.cardCounter++;
    card.textContent = cardText;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = "✖";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      card.remove();
    });

    card.appendChild(delBtn);
    return card;
  }

  addCard(container, text) {
    const card = this.createCard(text);
    container.appendChild(card);

    card.addEventListener("mousedown", (e) => {
      if (e.target.classList.contains("delete-btn")) return;
      this.draggedCard = card;

      const rect = card.getBoundingClientRect();
      this.offsetX = e.clientX - rect.left;
      this.offsetY = e.clientY - rect.top;

      card.style.width = rect.width + "px";
      card.classList.add("dragged");
      card.style.position = "fixed";
      card.style.zIndex = "1000";
      card.style.pointerEvents = "auto";

      this.moveCard(e);
      document.addEventListener("mousemove", this.mouseMoveHandler);
      document.addEventListener("mouseup", this.mouseUpHandler);
    });
  }

  mouseMoveHandler = (e) => {
    if (!this.draggedCard) return;
    this.moveCard(e);
    this.updateDropIndicator(e);
  };

  mouseUpHandler = (e) => {
    if (!this.draggedCard) return;

    const desks = Array.from(this.planer.querySelectorAll(".collumn"));
    let targetContainer = null;
    for (const desk of desks) {
      const rect = desk.getBoundingClientRect();
      if (
        e.clientX > rect.left &&
        e.clientX < rect.right &&
        e.clientY > rect.top &&
        e.clientY < rect.bottom
      ) {
        targetContainer = desk.querySelector(".cards-container");
        break;
      }
    }

    if (targetContainer) {
      if (this.dropIndicator && this.dropIndicator.parentElement) {
        targetContainer.insertBefore(this.draggedCard, this.dropIndicator);
      } else {
        targetContainer.appendChild(this.draggedCard);
      }
    }

    this.draggedCard.style.position = "relative";
    this.draggedCard.style.zIndex = "0";
    this.draggedCard.style.top = "";
    this.draggedCard.style.left = "";
    this.draggedCard.style.pointerEvents = "";
    this.draggedCard.style.width = "100%";
    this.draggedCard.classList.remove("dragged");
    this.draggedCard = null;

    this.removeDropIndicator();

    document.removeEventListener("mousemove", this.mouseMoveHandler);
    document.removeEventListener("mouseup", this.mouseUpHandler);
  };

  moveCard(e) {
    this.draggedCard.style.left = `${e.clientX - this.offsetX}px`;
    this.draggedCard.style.top = `${e.clientY - this.offsetY}px`;
  }

  createDropIndicator(height = 40) {
    const indicator = document.createElement("div");
    indicator.className = "drop-indicator";
    indicator.style.height = `${height}px`;
    indicator.style.background = "teal";
    indicator.style.margin = "5px 0";
    indicator.style.borderRadius = "5px";
    return indicator;
  }

  updateDropIndicator(e) {
    const desks = Array.from(this.planer.querySelectorAll(".collumn"));
    this.removeDropIndicator();

    let closestCard = null;
    let targetContainer = null;

    for (const desk of desks) {
      const rect = desk.getBoundingClientRect();
      if (
        e.clientX > rect.left &&
        e.clientX < rect.right &&
        e.clientY > rect.top &&
        e.clientY < rect.bottom
      ) {
        targetContainer = desk.querySelector(".cards-container");
        break;
      }
    }

    if (!targetContainer) return;

    const cards = Array.from(
      targetContainer.querySelectorAll(".card:not(.dragged)"),
    );
    let minDistance = Infinity;

    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      const distance = e.clientY - (rect.top + rect.height / 2);
      if (distance < 0 && Math.abs(distance) < minDistance) {
        minDistance = Math.abs(distance);
        closestCard = card;
      }
    }

    this.dropIndicator = this.createDropIndicator(
      this.draggedCard.offsetHeight,
    );
    if (closestCard) {
      targetContainer.insertBefore(this.dropIndicator, closestCard);
    } else {
      targetContainer.appendChild(this.dropIndicator);
    }
  }

  removeDropIndicator() {
    if (this.dropIndicator && this.dropIndicator.parentElement) {
      this.dropIndicator.remove();
    }
    this.dropIndicator = null;
  }
}
