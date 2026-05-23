# Fix the web portal login bug
$file = "c:\Users\valiv\OneDrive\Desktop\Sripaad\civic_x-main\web-portal\index.html"
$content = Get-Content $file -Raw

# Replace the malformed line with proper formatting
$content = $content -replace '(\s+\}\);)\s*\\n\\n\s+(const data = await response\.json\(\);)', '$1

                $2'

Set-Content $file -Value $content -NoNewline
Write-Host "✅ Fixed web portal login bug!" -ForegroundColor Green
Write-Host "Now refresh your browser (Ctrl+Shift+R) to load the fixed version"
