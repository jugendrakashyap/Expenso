const GithubConfig = require("../models/githubConfigSchema");

const getHeaders = (token) => {
  const headers = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "Expenso-App",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

// Helper for github fetch
const githubFetch = async (url, token) => {
  const response = await fetch(url, { headers: getHeaders(token) });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.message || `GitHub API error: ${response.statusText}`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }
  return response.json();
};

const getGithubConfig = async (req, res) => {
  try {
    const userId = req.userId;
    let config = await GithubConfig.findOne({ userId });
    if (!config) {
      config = { githubUsername: "", githubToken: "" };
    } else {
      // Obfuscate token for response security
      config = {
        githubUsername: config.githubUsername || "",
        githubToken: config.githubToken ? "••••••••" + config.githubToken.slice(-4) : "",
        hasToken: !!config.githubToken,
      };
    }
    res.status(200).json(config);
  } catch (err) {
    console.error("getGithubConfig error:", err);
    res.status(500).json({ message: "Failed to get GitHub config", error: err.message });
  }
};

const saveGithubConfig = async (req, res) => {
  try {
    const userId = req.userId;
    const { githubUsername, githubToken } = req.body;

    const update = { githubUsername: githubUsername ? githubUsername.trim() : "" };
    if (githubToken !== undefined && !githubToken.startsWith("••••••••")) {
      update.githubToken = githubToken.trim();
    }

    const config = await GithubConfig.findOneAndUpdate(
      { userId },
      { $set: update },
      { new: true, upsert: true }
    );

    res.status(200).json({
      message: "GitHub settings saved successfully!",
      config: {
        githubUsername: config.githubUsername,
        githubToken: config.githubToken ? "••••••••" + config.githubToken.slice(-4) : "",
        hasToken: !!config.githubToken,
      },
    });
  } catch (err) {
    console.error("saveGithubConfig error:", err);
    res.status(500).json({ message: "Failed to save GitHub config", error: err.message });
  }
};

const getUserRepos = async (req, res) => {
  try {
    const userId = req.userId;
    const userConfig = await GithubConfig.findOne({ userId });
    const queryUsername = req.query.username || userConfig?.githubUsername;
    const token = userConfig?.githubToken;

    let url;
    if (token) {
      // /user/repos with token returns both public and private repos
      url = "https://api.github.com/user/repos?sort=updated&per_page=100&visibility=all&affiliation=owner,collaborator,organization_member";
    } else if (queryUsername) {
      url = `https://api.github.com/users/${encodeURIComponent(queryUsername)}/repos?sort=updated&per_page=100`;
    } else {
      return res.status(400).json({ message: "Please provide a GitHub username or configure a token." });
    }

    const data = await githubFetch(url, token);
    const repos = Array.isArray(data) ? data.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      private: repo.private,
      html_url: repo.html_url,
      description: repo.description,
      fork: repo.fork,
      stargazers_count: repo.stargazers_count,
      watchers_count: repo.watchers_count,
      language: repo.language,
      forks_count: repo.forks_count,
      open_issues_count: repo.open_issues_count,
      updated_at: repo.updated_at,
      created_at: repo.created_at,
      pushed_at: repo.pushed_at,
      default_branch: repo.default_branch,
      topics: repo.topics || [],
      owner: {
        login: repo.owner?.login,
        avatar_url: repo.owner?.avatar_url,
      }
    })) : [];

    res.status(200).json({ repos, username: queryUsername || "Authenticated User" });
  } catch (err) {
    console.error("getUserRepos error:", err);
    res.status(err.status || 500).json({ message: err.message });
  }
};

const getRepoDetails = async (req, res) => {
  try {
    const userId = req.userId;
    const { owner, repo } = req.query;
    if (!owner || !repo) {
      return res.status(400).json({ message: "owner and repo query params are required" });
    }

    const userConfig = await GithubConfig.findOne({ userId });
    const token = userConfig?.githubToken;

    const repoUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
    const langUrl = `${repoUrl}/languages`;
    const readmeUrl = `${repoUrl}/readme`;

    const repoDetails = await githubFetch(repoUrl, token);
    const languages = await githubFetch(langUrl, token).catch(() => ({}));

    let readmeContent = "";
    try {
      const readmeRes = await fetch(readmeUrl, {
        headers: { ...getHeaders(token), "Accept": "application/vnd.github.raw+json" }
      });
      if (readmeRes.ok) {
        readmeContent = await readmeRes.text();
      }
    } catch (e) {
      console.warn("Could not fetch readme:", e.message);
    }

    res.status(200).json({
      details: repoDetails,
      languages,
      readme: readmeContent,
    });
  } catch (err) {
    console.error("getRepoDetails error:", err);
    res.status(err.status || 500).json({ message: err.message });
  }
};

const getRepoContents = async (req, res) => {
  try {
    const userId = req.userId;
    const { owner, repo, path = "" } = req.query;
    if (!owner || !repo) {
      return res.status(400).json({ message: "owner and repo query params are required" });
    }

    const userConfig = await GithubConfig.findOne({ userId });
    const token = userConfig?.githubToken;

    const contentsUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeURIComponent(path)}`;
    const data = await githubFetch(contentsUrl, token);

    if (Array.isArray(data)) {
      const items = data.map(item => ({
        name: item.name,
        path: item.path,
        type: item.type, // 'file' or 'dir'
        size: item.size,
        download_url: item.download_url,
      })).sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1));

      return res.status(200).json({ type: "dir", items });
    } else {
      let contentString = "";
      if (data.content && data.encoding === "base64") {
        contentString = Buffer.from(data.content, "base64").toString("utf-8");
      }
      return res.status(200).json({
        type: "file",
        name: data.name,
        path: data.path,
        size: data.size,
        content: contentString,
        download_url: data.download_url,
      });
    }
  } catch (err) {
    console.error("getRepoContents error:", err);
    res.status(err.status || 500).json({ message: err.message });
  }
};

const getUserActivity = async (req, res) => {
  try {
    const userId = req.userId;
    const userConfig = await GithubConfig.findOne({ userId });
    let targetUsername = req.query.username || userConfig?.githubUsername;
    const token = userConfig?.githubToken;

    // Resolve username from token if not explicitly provided
    if (!targetUsername && token) {
      try {
        const userData = await githubFetch("https://api.github.com/user", token);
        if (userData?.login) {
          targetUsername = userData.login;
        }
      } catch (e) {
        console.warn("Could not resolve username from token:", e.message);
      }
    }

    if (!targetUsername) {
      return res.status(400).json({ message: "GitHub username is required" });
    }

    const eventsUrl = `https://api.github.com/users/${encodeURIComponent(targetUsername)}/events/public?per_page=100`;
    let events = [];
    try {
      events = await githubFetch(eventsUrl, token);
    } catch (e) {
      // Fine-grained PATs or token restrictions can return 403 on /events/public. Retry unauthenticated.
      try {
        events = await githubFetch(eventsUrl, null);
      } catch (e2) {
        console.error("Events fetch failed:", e2.message);
        events = [];
      }
    }

    const activityList = Array.isArray(events) ? events.slice(0, 30).map(ev => ({
      id: ev.id,
      type: ev.type,
      repo: ev.repo?.name,
      created_at: ev.created_at,
      payload: {
        commits: ev.payload?.commits ? ev.payload.commits.map(c => ({ sha: c.sha?.slice(0, 7), message: c.message })) : [],
        action: ev.payload?.action,
        ref_type: ev.payload?.ref_type,
        issue_title: ev.payload?.issue?.title,
        pr_title: ev.payload?.pull_request?.title,
      }
    })) : [];

    // Calculate Streak & Heatmap Stats
    const commitCountsByDate = {};
    let totalCommits = 0;
    let lastActiveDate = null;
    let lastActiveRepo = null;

    if (Array.isArray(events)) {
      events.forEach(ev => {
        if (ev.created_at) {
          const dateStr = ev.created_at.split("T")[0];
          let numCommits = 1;
          if (ev.type === "PushEvent") {
            numCommits = ev.payload?.commits?.length || ev.payload?.size || ev.payload?.distinct_size || 1;
          }
          commitCountsByDate[dateStr] = (commitCountsByDate[dateStr] || 0) + numCommits;
          totalCommits += numCommits;
          if (!lastActiveDate) {
            lastActiveDate = dateStr;
            lastActiveRepo = ev.repo?.name;
          }
        }
      });
    }

    // Fetch repositories and scan recent commits (including private repos)
    try {
      const reposUrl = token
        ? "https://api.github.com/user/repos?sort=pushed&per_page=30&visibility=all&affiliation=owner,collaborator,organization_member"
        : `https://api.github.com/users/${encodeURIComponent(targetUsername)}/repos?sort=pushed&per_page=30`;
      
      const userRepos = await githubFetch(reposUrl, token);
      if (Array.isArray(userRepos)) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        for (const repo of userRepos.slice(0, 10)) {
          if (repo.pushed_at) {
            const pushedDate = new Date(repo.pushed_at);
            if (pushedDate >= thirtyDaysAgo) {
              const repoOwner = repo.owner?.login || targetUsername;
              const repoName = repo.name;
              
              try {
                const commitsUrl = `https://api.github.com/repos/${encodeURIComponent(repoOwner)}/${encodeURIComponent(repoName)}/commits?per_page=50&since=${thirtyDaysAgo.toISOString()}`;
                const commits = await githubFetch(commitsUrl, token);
                if (Array.isArray(commits)) {
                  commits.forEach(c => {
                    const commitDateStr = (c.commit?.author?.date || c.commit?.committer?.date || repo.pushed_at).split("T")[0];
                    commitCountsByDate[commitDateStr] = (commitCountsByDate[commitDateStr] || 0) + 1;
                    totalCommits += 1;
                    if (!lastActiveDate || new Date(commitDateStr) >= new Date(lastActiveDate)) {
                      lastActiveDate = commitDateStr;
                      lastActiveRepo = repoName;
                    }
                  });
                }
              } catch (commitErr) {
                const dateStr = repo.pushed_at.split("T")[0];
                if (!commitCountsByDate[dateStr]) commitCountsByDate[dateStr] = 1;
                if (!lastActiveDate || new Date(dateStr) >= new Date(lastActiveDate)) {
                  lastActiveDate = dateStr;
                  lastActiveRepo = repoName;
                }
              }
            }
          }
        }
      }
    } catch (e) {
      console.warn("Could not fetch repo push dates:", e.message);
    }

    // Calculate Current Month Heatmap Grid
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed
    const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const todayDateNumber = now.getDate();
    const todayStr = now.toISOString().split("T")[0];

    let thisMonthCommits = 0;
    let thisMonthActiveDays = 0;
    const currentMonthDays = [];

    for (let day = 1; day <= daysInCurrentMonth; day++) {
      const d = new Date(Date.UTC(currentYear, currentMonth, day));
      const dateStr = d.toISOString().split("T")[0];
      const count = commitCountsByDate[dateStr] || 0;
      let level = 0;
      if (count >= 6) level = 4;
      else if (count >= 4) level = 3;
      else if (count >= 2) level = 2;
      else if (count >= 1) level = 1;

      if (count > 0) {
        thisMonthCommits += count;
        thisMonthActiveDays += 1;
      }

      currentMonthDays.push({
        dayNumber: day,
        date: dateStr,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        count,
        level,
        isToday: day === todayDateNumber,
        isPast: day <= todayDateNumber,
      });
    }

    // Past 30 Days Heatmap for overview
    const past30Days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const count = commitCountsByDate[dateStr] || 0;
      let level = 0;
      if (count >= 6) level = 4;
      else if (count >= 4) level = 3;
      else if (count >= 2) level = 2;
      else if (count >= 1) level = 1;

      past30Days.push({
        date: dateStr,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        count,
        level,
      });
    }

    const uniqueDates = Object.keys(commitCountsByDate).sort();
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    if (uniqueDates.length > 0) {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      let checkDate = new Date(now);
      if (!commitCountsByDate[todayStr] && !commitCountsByDate[yesterdayStr]) {
        currentStreak = 0;
      } else {
        if (!commitCountsByDate[todayStr]) {
          checkDate = yesterday;
        }
        while (true) {
          const dStr = checkDate.toISOString().split("T")[0];
          if (commitCountsByDate[dStr] > 0) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            break;
          }
        }
      }

      let prevDate = null;
      uniqueDates.forEach(dateStr => {
        const curDate = new Date(dateStr);
        if (!prevDate) {
          tempStreak = 1;
        } else {
          const diffDays = Math.round((curDate - prevDate) / (1000 * 60 * 60 * 24));
          if (diffDays === 1) {
            tempStreak++;
          } else {
            tempStreak = 1;
          }
        }
        prevDate = curDate;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      });
    }

    res.status(200).json({
      username: targetUsername,
      activity: activityList,
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      totalCommits,
      thisMonthCommits,
      thisMonthActiveDays,
      monthName,
      daysInCurrentMonth,
      currentMonthDays,
      activeDaysCount: uniqueDates.length,
      lastActiveDate,
      lastActiveRepo,
      past30Days,
      recentDates: Array.from(uniqueDates),
    });
  } catch (err) {
    console.error("getUserActivity error:", err);
    res.status(err.status || 500).json({ message: err.message });
  }
};

module.exports = {
  getGithubConfig,
  saveGithubConfig,
  getUserRepos,
  getRepoDetails,
  getRepoContents,
  getUserActivity,
};
