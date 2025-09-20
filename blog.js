 const storageKey = "simple_blog_posts_v1";
      let posts = JSON.parse(localStorage.getItem(storageKey) || "[]");

      const el = (id) => document.getElementById(id);
      const render = () => {
        const container = el("posts");
        container.innerHTML = "";
        const q = el("q").value.trim().toLowerCase();
        const list = posts
          .filter((p) => {
            if (!q) return true;
            return (p.title + " " + p.content).toLowerCase().includes(q);
          })
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        if (list.length === 0) {
          container.innerHTML =
            '<div class="small card" style="text-align:center">No posts yet — write your first one!</div>';
          return;
        }

        for (const p of list) {
          const node = document.createElement("article");
          node.className = "post card";
          node.innerHTML = `
          <h3>${escapeHtml(p.title)}</h3>
          <div class="meta">${new Date(p.date).toLocaleString()}</div>
          <p>${nl2br(escapeHtml(p.content))}</p>
          <div class="actions">
            <button data-id="${p.id}" class="edit">Edit</button>
            <button data-id="${p.id}" class="del ghost">Delete</button>
          </div>
        `;
          container.appendChild(node);
        }

        // attach handlers
        container.querySelectorAll(".del").forEach(
          (b) =>
            (b.onclick = (e) => {
              const id = e.currentTarget.dataset.id;
              if (confirm("Delete this post?")) {
                posts = posts.filter((x) => x.id !== id);
                saveAndRender();
              }
            })
        );

        container.querySelectorAll(".edit").forEach(
          (b) =>
            (b.onclick = (e) => {
              const id = e.currentTarget.dataset.id;
              const p = posts.find((x) => x.id === id);
              if (!p) return;
              el("title").value = p.title;
              el("content").value = p.content;
              el("publish").textContent = "Update";
              el("publish").dataset.editing = id;
              window.scrollTo({ top: 0, behavior: "smooth" });
            })
        );
      };

      function saveAndRender() {
        localStorage.setItem(storageKey, JSON.stringify(posts));
        render();
      }

      function nl2br(str) {
        return str.replace(/\n/g, "<br>");
      }
      function escapeHtml(unsafe) {
        return unsafe
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#039;");
      }

      el("publish").addEventListener("click", () => {
        const title = el("title").value.trim() || "Untitled";
        const content = el("content").value.trim();
        if (!content) {
          alert("Please write some content.");
          return;
        }

        const editingId = el("publish").dataset.editing;
        if (editingId) {
          const idx = posts.findIndex((p) => p.id === editingId);
          if (idx >= 0) {
            posts[idx].title = title;
            posts[idx].content = content;
            posts[idx].date = new Date().toISOString();
          }
          delete el("publish").dataset.editing;
          el("publish").textContent = "Publish";
        } else {
          posts.push({
            id: "p_" + Date.now(),
            title,
            content,
            date: new Date().toISOString(),
          });
        }

        el("title").value = "";
        el("content").value = "";
        saveAndRender();
      });

      el("clear").addEventListener("click", () => {
        el("title").value = "";
        el("content").value = "";
        delete el("publish").dataset.editing;
        el("publish").textContent = "Publish";
      });

      el("q").addEventListener("input", () => render());

      // initial render
      render();