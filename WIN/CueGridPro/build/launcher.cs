using System;
using System.Diagnostics;
using System.IO;
using System.Threading;
using System.Windows.Forms;

namespace CueGridProLauncher
{
    static class Program
    {
        [STAThread]
        static int Main()
        {
            try
            {
                string winDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\', '/');
                string appDir = Path.Combine(winDir, "CueGridPro");
                string launcherPy = Path.Combine(appDir, "backend", "launcher.py");
                string reqFile = Path.Combine(appDir, "requirements.txt");
                string venvPython = Path.Combine(appDir, ".venv", "Scripts", "python.exe");
                string venvPythonW = Path.Combine(appDir, ".venv", "Scripts", "pythonw.exe");

                if (!Directory.Exists(appDir) || !File.Exists(launcherPy))
                {
                    MessageBox.Show(
                        "Folder 'CueGridPro' (with backend\\launcher.py) was not found next to CueGrid Pro.exe.\n\n" +
                        "Please keep 'CueGrid Pro.exe' and the 'CueGridPro' folder together inside WIN.",
                        "CueGrid Pro",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                    return 1;
                }

                // Step 1: First-time setup if local .venv does not exist yet
                if (!File.Exists(venvPython))
                {
                    string sysPython = FindSystemPython();
                    if (string.IsNullOrEmpty(sysPython))
                    {
                        MessageBox.Show(
                            "Python 3.10+ was not found on this computer.\n\n" +
                            "Please install Python from https://www.python.org/downloads/\n" +
                            "(check 'Add Python to PATH' during installation), then run CueGrid Pro.exe again.",
                            "CueGrid Pro — Python Required",
                            MessageBoxButtons.OK,
                            MessageBoxIcon.Warning
                        );
                        return 1;
                    }

                    string setupCmd =
                        "title CueGrid Pro — First-Time Setup && " +
                        "echo ======================================================== && " +
                        "echo        CueGrid Pro — Installing Dependencies...          && " +
                        "echo ======================================================== && " +
                        "echo. && " +
                        "echo [1/2] Creating local Python environment (.venv)... && " +
                        "\"" + sysPython + "\" -m venv .venv && " +
                        "echo [2/2] Installing packages from requirements.txt... && " +
                        "\".venv\\Scripts\\python.exe\" -m pip install --upgrade pip --quiet && " +
                        "\".venv\\Scripts\\python.exe\" -m pip install -r requirements.txt --no-warn-script-location";

                    if (!RunVisibleCommand(setupCmd, appDir))
                    {
                        MessageBox.Show(
                            "Failed to set up the local Python environment (.venv).\n" +
                            "Please check your internet connection and Python 3.10+ installation.",
                            "CueGrid Pro — Setup Failed",
                            MessageBoxButtons.OK,
                            MessageBoxIcon.Error
                        );
                        return 1;
                    }
                }
                else
                {
                    // Step 2: Verify core dependencies (auto-install new packages like pyrekordbox after updates)
                    if (!CheckDependencies(venvPython, appDir) && File.Exists(reqFile))
                    {
                        string updateCmd =
                            "title CueGrid Pro — Updating Dependencies && " +
                            "echo Installing updated packages from requirements.txt... && " +
                            "\".venv\\Scripts\\python.exe\" -m pip install -r requirements.txt --no-warn-script-location";
                        RunVisibleCommand(updateCmd, appDir);
                    }
                }

                // Step 3: Launch CueGrid Pro silently via pythonw.exe (no console window)
                string runnerExe = File.Exists(venvPythonW) ? venvPythonW : venvPython;
                var psi = new ProcessStartInfo
                {
                    FileName = runnerExe,
                    Arguments = "\"" + launcherPy + "\"",
                    WorkingDirectory = appDir,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    WindowStyle = ProcessWindowStyle.Hidden
                };

                Process proc = Process.Start(psi);
                if (proc == null)
                {
                    MessageBox.Show("Could not start CueGrid Pro.", "CueGrid Pro", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return 1;
                }

                // Briefly verify the server process didn't crash immediately on startup
                if (proc.WaitForExit(1800) && proc.ExitCode != 0)
                {
                    string logPath = Path.Combine(Path.GetTempPath(), "CueGridPro.log");
                    string details = "";
                    try
                    {
                        if (File.Exists(logPath))
                        {
                            string content = File.ReadAllText(logPath);
                            if (content.Length > 1200)
                                content = content.Substring(content.Length - 1200);
                            details = "\n\nLog (" + logPath + "):\n" + content;
                        }
                    }
                    catch { }

                    MessageBox.Show(
                        "CueGrid Pro failed to start (exit code " + proc.ExitCode + ")." + details,
                        "CueGrid Pro — Startup Error",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                    return 1;
                }

                return 0;
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Unexpected error starting CueGrid Pro:\n" + ex.Message,
                    "CueGrid Pro",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return 1;
            }
        }

        private static bool CheckDependencies(string pythonExe, string workingDir)
        {
            try
            {
                // Fast spec check (~80ms) instead of importing heavy librosa/scipy (~4s)
                var psi = new ProcessStartInfo
                {
                    FileName = pythonExe,
                    Arguments = "-c \"import importlib.util, sys; mods=('uvicorn','fastapi','librosa','soundfile','pyrekordbox'); sys.exit(0 if all(importlib.util.find_spec(m) for m in mods) else 1)\"",
                    WorkingDirectory = workingDir,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    WindowStyle = ProcessWindowStyle.Hidden
                };
                using (Process p = Process.Start(psi))
                {
                    if (p == null) return false;
                    p.WaitForExit(10000);
                    return p.HasExited && p.ExitCode == 0;
                }
            }
            catch
            {
                return false;
            }
        }

        private static bool RunVisibleCommand(string command, string workingDir)
        {
            try
            {
                var psi = new ProcessStartInfo
                {
                    FileName = "cmd.exe",
                    Arguments = "/c " + command,
                    WorkingDirectory = workingDir,
                    UseShellExecute = true
                };
                using (Process p = Process.Start(psi))
                {
                    if (p == null) return false;
                    p.WaitForExit();
                    return p.ExitCode == 0;
                }
            }
            catch
            {
                return false;
            }
        }

        private static string FindSystemPython()
        {
            string[] candidates = { "python", "py" };
            foreach (string cand in candidates)
            {
                try
                {
                    var psi = new ProcessStartInfo
                    {
                        FileName = cand,
                        Arguments = cand == "py" ? "-3 -c \"import sys; print(sys.executable)\"" : "-c \"import sys; print(sys.executable)\"",
                        UseShellExecute = false,
                        RedirectStandardOutput = true,
                        CreateNoWindow = true
                    };
                    using (Process p = Process.Start(psi))
                    {
                        if (p == null) continue;
                        string output = p.StandardOutput.ReadToEnd().Trim();
                        p.WaitForExit(4000);
                        if (p.ExitCode == 0 && !string.IsNullOrEmpty(output) && File.Exists(output))
                        {
                            return output;
                        }
                    }
                }
                catch { }
            }
            return null;
        }
    }
}
