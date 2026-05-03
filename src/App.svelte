<script>
  import { fetchUserRepos, fetchRepoDetail, fetchLatestRelease, fetchReadme } from "./lib/github.js";
  import RepoCard from "./lib/RepoCard.svelte";
  import RepoDetail from "./lib/RepoDetail.svelte";

  let columns = $state([]);
  let nextId = $state(1);
  let editingId = $state(null);
  let editValue = $state("");

  // Start with empty — "New Tab" button will be shown
  // No auto-load. User must click "New Tab" first.

  function parseLabel(label) {
    const trimmed = label.trim();
    const slash = trimmed.indexOf("/");
    if (slash === -1) return { type: "user", user: trimmed, repo: null };
    return {
      type: "repo",
      user: trimmed.substring(0, slash).trim(),
      repo: trimmed.substring(slash + 1).trim(),
    };
  }

  function addColumn() {
    const id = nextId++;
    columns = [...columns, { id, label: "", type: null, data: null, loading: false, error: null, release: null, readme: null }];
    editingId = id;
    editValue = "";
  }

  // Auto-save column labels to localStorage
  $effect(() => {
    const labels = columns
      .filter(c => c.label && c.label.trim())
      .map(c => c.label);
    if (labels.length > 0) {
      localStorage.setItem("gitdeck-columns", JSON.stringify(labels));
    } else {
      localStorage.removeItem("gitdeck-columns");
    }
  });

  function removeColumn(id) {
    columns = columns.filter(c => c.id !== id);
    if (editingId === id) editingId = null;
  }

  function startEdit(id, currentLabel) {
    editingId = id;
    editValue = currentLabel;
  }

  function cancelEdit() {
    const col = columns.find(c => c.id === editingId);
    // If column was just created (empty label, never loaded), remove it
    if (col && !col.label && !col.data && !col.loading) {
      removeColumn(editingId);
    }
    editingId = null;
    editValue = "";
  }

  async function confirmEdit(id) {
    const col = columns.find(c => c.id === id);
    if (!col) return;

    const label = editValue.trim();
    editingId = null;

    if (!label) {
      // Empty label on a new column — remove it
      if (!col.label && !col.data) {
        removeColumn(id);
      }
      return;
    }

    col.label = label;
    const parsed = parseLabel(label);
    col.type = parsed.type;
    col.data = null;
    col.release = null;
    col.readme = null;

    await loadColumn(id);
  }

  async function loadColumn(id) {
    const col = columns.find(c => c.id === id);
    if (!col) return;
    const parsed = parseLabel(col.label);
    col.loading = true;
    col.error = null;
    try {
      if (parsed.type === "user") {
        const result = await fetchUserRepos(parsed.user);
        col.data = result.repos;
      } else {
        const result = await fetchRepoDetail(parsed.user, parsed.repo);
        col.data = result.repo;
        try {
          const [release, readme] = await Promise.all([
            fetchLatestRelease(parsed.user, parsed.repo),
            fetchReadme(parsed.user, parsed.repo),
          ]);
          col.release = release;
          col.readme = readme;
        } catch (e) {
          console.error(`[gitdeck] Failed to fetch release/readme:`, e.message);
        }
      }
    } catch (e) {
      console.error(`[gitdeck] Failed to load "${col.label}":`, e.message);
      col.error = e.message;
    } finally {
      col.loading = false;
    }
  }

  function handleTitleClick(id, label) {
    startEdit(id, label);
  }

  function handleKeydown(e, id) {
    if (e.key === "Enter") {
      confirmEdit(id);
    } else if (e.key === "Escape") {
      cancelEdit();
    }
  }

  // Restore columns from localStorage on mount
  function restoreColumns() {
    try {
      const saved = localStorage.getItem("gitdeck-columns");
      if (saved) {
        const labels = JSON.parse(saved);
        if (Array.isArray(labels) && labels.length > 0) {
          labels.forEach(label => {
            const id = nextId++;
            const parsed = parseLabel(label);
            columns = [...columns, { id, label, type: parsed.type, data: null, loading: true, error: null, release: null, readme: null }];
            // Fire and forget the fetch
            loadColumn(id);
          });
        }
      }
    } catch (e) {
      console.error("[gitdeck] Failed to restore columns:", e.message);
    }
  }

  // Call restore on init
  restoreColumns();

  // Background refresh — silently update columns every 60 seconds
  $effect(() => {
    const interval = setInterval(() => {
      for (const col of columns) {
        if (col.label && col.label.trim() && !col.loading) {
          refreshColumn(col.id);
        }
      }
    }, 60_000);

    return () => clearInterval(interval);
  });

  async function refreshColumn(id) {
    const col = columns.find(c => c.id === id);
    if (!col || !col.label || col.loading) return;

    const parsed = parseLabel(col.label);
    try {
      if (parsed.type === "user") {
        const result = await fetchUserRepos(parsed.user);
        col.data = result.repos;
      } else {
        const result = await fetchRepoDetail(parsed.user, parsed.repo);
        col.data = result.repo;
        try {
          const [release, readme] = await Promise.all([
            fetchLatestRelease(parsed.user, parsed.repo),
            fetchReadme(parsed.user, parsed.repo),
          ]);
          col.release = release;
          col.readme = readme;
        } catch (_) {
          // silently ignore release/readme refresh failures
        }
      }
    } catch (e) {
      console.error(`[gitdeck] Background refresh failed for "${col.label}":`, e.message);
    }
  }
</script>

<div class="deck">
  {#each columns as col (col.id)}
    <div class="column">
      <!-- Column Header -->
      <div class="column-header">
        {#if editingId === col.id}
          <input
            class="column-title-input"
            type="text"
            bind:value={editValue}
            onkeydown={(e) => handleKeydown(e, col.id)}
            onblur={cancelEdit}
            placeholder="user or user/repo..."
            autofocus
          />
        {:else}
          <button class="column-title" onclick={() => handleTitleClick(col.id, col.label)}>
            {#if col.loading}
              <span class="col-spinner"></span>
            {:else}
              {col.label || "New Tab"}
            {/if}
          </button>
        {/if}
        <button class="column-close" onclick={() => removeColumn(col.id)} aria-label="Close column">
          <svg viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.749.749 0 01.926-.073l.134.073a.75.75 0 010 1.06L9.06 8l3.22 3.22a.749.749 0 01-.926 1.134l-.134-.073L8 9.06l-3.22 3.22a.749.749 0 01-1.134-.926l.073-.134L6.94 8 3.72 4.78a.75.75 0 010-1.06z"/></svg>
        </button>
      </div>

      <!-- Column Body -->
      <div class="column-body">
        {#if col.loading}
          <!-- Loading skeleton inside column -->
          {#if !col.type || col.type === "user"}
            {#each Array(4) as _}
              <div class="skeleton skeleton-card"></div>
            {/each}
          {:else}
            <div class="skeleton" style="height: 200px; border-radius: var(--radius);"></div>
          {/if}

        {:else if col.type === "user" && col.data}
          <div class="column-repo-list">
            {#each col.data as repo (repo.id)}
              <RepoCard {repo} />
            {/each}
          </div>

        {:else if col.type === "repo" && col.data}
          <div class="column-detail">
            <RepoDetail repo={col.data} release={col.release} readme={col.readme} />
          </div>

        {:else if !col.label}
          <!-- New empty column — nothing shown, just waiting for input -->
        {/if}
      </div>
    </div>
  {/each}

  {#if columns.length > 0}
    <button class="add-column-btn" onclick={addColumn} aria-label="Add column">
      <svg viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M7.75 2a.75.75 0 01.75.75V7h4.25a.75.75 0 110 1.5H8.5v4.25a.75.75 0 11-1.5 0V8.5H2.75a.75.75 0 010-1.5H7V2.75A.75.75 0 017.75 2z"/></svg>
    </button>
  {/if}

  <!-- New Tab button — only when no columns -->
  {#if columns.length === 0}
    <button class="new-tab-btn" onclick={addColumn}>
      <svg viewBox="0 0 16 16" width="20" height="20"><path fill="currentColor" d="M7.75 2a.75.75 0 01.75.75V7h4.25a.75.75 0 010 1.5H8.5v4.25a.75.75 0 01-1.5 0V8.5H2.75a.75.75 0 010-1.5H7V2.75A.75.75 0 017.75 2z"/></svg>
      New Tab
    </button>
  {/if}
</div>
