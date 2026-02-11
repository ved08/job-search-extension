(() => {
    const MODAL_ID = "hirehack-movable-modal";
    const MODAL_TEMPLATE_URL = chrome.runtime.getURL("modal.html");

    if (document.getElementById(MODAL_ID)) {
        return;
    }

    const loadModal = async () => {
        const response = await fetch(MODAL_TEMPLATE_URL);
        if (!response.ok) {
            throw new Error("Unable to load modal template");
        }
        const markup = await response.text();
        const wrapper = document.createElement("div");
        wrapper.innerHTML = markup.trim();
        const modal = wrapper.firstElementChild;
        if (!modal) {
            throw new Error("Modal template is empty");
        }
        modal.id = MODAL_ID;
        document.body.appendChild(modal);
        return modal;
    };

    const initializeModal = async () => {
        let modal;
        try {
            modal = await loadModal();
        } catch (error) {
            return;
        }

        const header = modal.querySelector(".hirehack-modal-header");
        const closeButton = modal.querySelector(".hirehack-modal-close");
        if (!header || !closeButton) {
            return;
        }

        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let startLeft = 0;
        let startTop = 0;

        const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

        const updatePosition = (clientX, clientY) => {
            const dx = clientX - startX;
            const dy = clientY - startY;
            const nextLeft = startLeft + dx;
            const nextTop = startTop + dy;

            const maxLeft = window.innerWidth - modal.offsetWidth - 8;
            const maxTop = window.innerHeight - modal.offsetHeight - 8;

            modal.style.left = `${clamp(nextLeft, 8, Math.max(8, maxLeft))}px`;
            modal.style.top = `${clamp(nextTop, 8, Math.max(8, maxTop))}px`;
        };

        const onPointerMove = (event) => {
            if (!isDragging) {
                return;
            }
            updatePosition(event.clientX, event.clientY);
        };

        const endDrag = () => {
            if (!isDragging) {
                return;
            }
            isDragging = false;
            document.body.classList.remove("hirehack-modal-dragging");
            document.removeEventListener("pointermove", onPointerMove);
            document.removeEventListener("pointerup", endDrag);
        };

        header.addEventListener("pointerdown", (event) => {
            if (event.button !== 0) {
                return;
            }
            isDragging = true;
            startX = event.clientX;
            startY = event.clientY;
            const rect = modal.getBoundingClientRect();
            startLeft = rect.left;
            startTop = rect.top;
            document.body.classList.add("hirehack-modal-dragging");
            document.addEventListener("pointermove", onPointerMove);
            document.addEventListener("pointerup", endDrag);
        });

        closeButton.addEventListener("click", () => {
            modal.remove();
        });

        const redirectToLinkedIn = (keyword) => {
            const trimmedKeyword = keyword.trim();
            if (!trimmedKeyword) {
                return;
            }
            const encodedKeyword = encodeURIComponent(trimmedKeyword);
            window.location.assign(
                `https://www.linkedin.com/jobs/search/?keywords=${encodedKeyword}&f_TPR=r604800`
            );
        };

        const searchInput = modal.querySelector('input[type="text"]');
        const searchSubmit = modal.querySelector('input[type="submit"]');

        if (searchInput) {
            searchInput.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    redirectToLinkedIn(searchInput.value || "");
                }
            });
        }

        if (searchSubmit && searchInput) {
            searchSubmit.addEventListener("click", (event) => {
                event.preventDefault();
                redirectToLinkedIn(searchInput.value || "");
            });
        }

        modal.addEventListener("click", (event) => {
            const target = event.target;
            if (!(target instanceof HTMLButtonElement)) {
                return;
            }
            if (target.classList.contains("hirehack-modal-close")) {
                return;
            }
            redirectToLinkedIn(target.textContent || "");
        });
    };

    void initializeModal();
})();
