<script>
  import { fetchUserRepos } from "./lib/github.js";
  import RepoCard from "./lib/RepoCard.svelte";

  let username = $state("macedot");
  let inputValue = $state("macedot");
  let repos = $state([]);
  let loading = $state(true);
  let error = $state(null);
  let rate = $state({ remaining: 0, limit: 0, reset: 0 });

  async function loadRepos(user) {
    loading = true;
    error = null;
    try {
      const data = await fetchUserRepos(user);
      repos = data.repos;
      rate = data.rate;
    } catch (e) {
      error = e.message;
      repos = [];
    } finally {
      loading = false;
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    username = trimmed;
    loadRepos(trimmed);
  }

  let fillPercent = $derived(
    rate.limit > 0 ? ((rate.limit - rate.remaining) / rate.limit) * 100 : 0,
  );

  let barColor = $derived(
    fillPercent > 80 ? "var(--accent-red)"
    : fillPercent > 50 ? "var(--accent-orange)"
    : "var(--accent-green)",
  );

  // initial load
  loadRepos(username);
</script>

<!-- Header -->
<header class="header">
  <div class="container header-inner">
    <a href="/" class="logo">
      <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true">
        <path fill="currentColor" d="M8 0a8 8 0 00-2.53 15.59c.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.64 7.64 0 014 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8.01 8.01 0 008 0z"/>
      </svg>
      GitDeck
      <span>/ {username}</span>
    </a>

    <form onsubmit={handleSubmit} class="search-form">
      <svg class="search-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path fill="currentColor" d="M10.68 11.74a6 6 0 01-7.922-8.982 6 6 0 018.982 7.922l3.04 3.04a.749.749 0 01-.326 1.275.749.749 0 01-.734-.215ZM11.5 7a4.499 4.499 0 10-8.997 0A4.499 4.499 0 0011.5 7Z"/>
      </svg>
      <input
        class="search-input"
        type="text"
        bind:value={inputValue}
        placeholder="GitHub username..."
        aria-label="GitHub username"
      />
    </form>
  </div>
</header>

<!-- Content -->
<main class="main">
  <div class="container">
    {#if loading}
      <div class="repo-grid">
        {#each Array(6) as _}
          <div class="skeleton skeleton-card"></div>
        {/each}
      </div>

    {:else if error}
      <div class="repo-grid">
        <div class="state-message">
          <svg viewBox="0 0 16 16" width="48" height="48" aria-hidden="true">
            <path fill="currentColor" d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0114.082 15H1.918a1.75 1.75 0 01-1.543-2.575ZM8 5a.75.75 0 00-.75.75v2.5a.75.75 0 001.5 0v-2.5A.75.75 0 008 5Zm1 6a1 1 0 11-2 0 1 1 0 012 0Z"/>
          </svg>
          <h3>Something went wrong</h3>
          <p>{error}</p>
        </div>
      </div>

    {:else if repos.length === 0}
      <div class="repo-grid">
        <div class="state-message">
          <svg viewBox="0 0 16 16" width="48" height="48" aria-hidden="true">
            <path fill="currentColor" d="m8.878.392 5.25 3.045c.54.314.872.89.872 1.514v7.098a1.75 1.75 0 01-.872 1.514l-5.25 3.045a1.75 1.75 0 01-1.756 0l-5.25-3.045a1.75 1.75 0 01-.872-1.514V4.951c0-.624.332-1.201.872-1.514L7.122.392a1.75 1.75 0 011.756 0ZM7.875 1.69l-5.063 2.94L8 7.399l5.188-2.77-5.063-2.94a.248.248 0 00-.25 0ZM2.5 5.799v5.937c0 .089.047.171.125.216l5.063 2.938a.252.252 0 00.25 0l5.063-2.938a.252.252 0 00.124-.216V5.799L8.75 8.617v5.633a.75.75 0 01-1.5 0V8.617Z"/>
          </svg>
          <h3>No repositories found</h3>
          <p>{username} hasn't created any public repositories yet.</p>
        </div>
      </div>

    {:else}
      <div class="repo-grid">
        {#each repos as repo (repo.id)}
          <RepoCard {repo} />
        {/each}
      </div>

      {#if rate.limit > 0}
        <div class="ratelimit">
          <span>API</span>
          <div class="ratelimit-bar">
            <div class="ratelimit-fill" style="width: {fillPercent}%; background-color: {barColor}"></div>
          </div>
          <span>{rate.remaining}/{rate.limit}</span>
        </div>
      {/if}
    {/if}
  </div>
</main>
