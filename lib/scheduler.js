import { getProjects, getDb, saveScript, getScripts, addScriptLog, updateScriptLastExecuted } from './db';
import { runScript } from './scriptRunner';

let schedulerInterval = null;

const INTERVALS = {
  '15m': 15 * 60 * 1000,
  '30m': 30 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '2h': 2 * 60 * 60 * 1000,
  '4h': 4 * 60 * 60 * 1000,
  '8h': 8 * 60 * 60 * 1000,
  '12h': 12 * 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '1w': 7 * 24 * 60 * 60 * 1000,
  '1M': 30 * 24 * 60 * 60 * 1000
};

export function startScheduler() {
  if (global.schedulerStarted) return;
  global.schedulerStarted = true;
  console.log('[SCHEDULER] Starting background script scheduler (1 minute ticks)...');

  // Check every 60 seconds
  schedulerInterval = setInterval(checkAndRunScheduledScripts, 60000);
  
  // Run an initial check immediately on start
  checkAndRunScheduledScripts();
}

async function checkAndRunScheduledScripts() {
  try {
    const projects = getProjects();
    const now = new Date();

    for (const project of projects) {
      const projectName = project.name;
      
      let scripts = [];
      try {
        scripts = getScripts(projectName);
      } catch (err) {
        // Table _pulsedb_scripts might not exist yet, skip this project
        continue;
      }

      const cronScripts = scripts.filter(s => s.trigger_type === 'CRON' && s.cron_interval);

      for (const script of cronScripts) {
        const intervalMs = INTERVALS[script.cron_interval];
        if (!intervalMs) continue;

        let shouldExecute = false;
        if (!script.last_executed) {
          shouldExecute = true;
        } else {
          // parse GMT last executed
          const lastExec = new Date(script.last_executed + ' UTC');
          const elapsed = now.getTime() - lastExec.getTime();
          if (elapsed >= intervalMs) {
            shouldExecute = true;
          }
        }

        if (shouldExecute) {
          console.log(`[SCHEDULER] Running scheduled script "${script.name}" for project "${projectName}"`);
          
          // Mark execution to prevent double run on slow scripts
          updateScriptLastExecuted(projectName, script.id);

          // Run script
          runScript(projectName, script.code)
            .then(result => {
              const logStatus = result.success ? 'SUCCESS' : 'FAILED';
              const logText = result.logs.join('\n');
              addScriptLog(projectName, script.id, logStatus, logText);
            })
            .catch(err => {
              addScriptLog(projectName, script.id, 'FAILED', `[SCHEDULER ERROR] ${err.message}`);
            });
        }
      }
    }
  } catch (error) {
    console.error('[SCHEDULER ERROR]', error);
  }
}
