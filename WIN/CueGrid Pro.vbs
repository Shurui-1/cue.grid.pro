Set WshShell = CreateObject("WScript.Shell")
Set FSO = CreateObject("Scripting.FileSystemObject")

WinDir   = FSO.GetParentFolderName(WScript.ScriptFullName)
AppDir   = WinDir & "\CueGridPro"
PythonW  = AppDir & "\.venv\Scripts\pythonw.exe"
StartPy  = AppDir & "\start.py"
StartBat = AppDir & "\start.bat"
ExePath  = AppDir & "\dist\CueGridPro\CueGridPro.exe"

If Not FSO.FolderExists(AppDir) Then
    MsgBox "Folder 'CueGridPro' was not found next to this launcher.", vbCritical, "CueGrid Pro"
    WScript.Quit 1
End If

WshShell.CurrentDirectory = AppDir

If FSO.FileExists(PythonW) And FSO.FileExists(StartPy) Then
    WshShell.Run Chr(34) & PythonW & Chr(34) & " " & Chr(34) & StartPy & Chr(34), 0, False
ElseIf FSO.FileExists(ExePath) Then
    WshShell.Run Chr(34) & ExePath & Chr(34), 0, False
ElseIf FSO.FileExists(StartBat) Then
    ' First-time setup: open console visibly to create .venv and install dependencies
    WshShell.Run Chr(34) & StartBat & Chr(34), 1, False
Else
    WshShell.Run "pythonw.exe " & Chr(34) & StartPy & Chr(34), 0, False
End If
