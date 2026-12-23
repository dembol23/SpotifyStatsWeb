export function downloadFile(file: File) {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = file.name;
    link.click();

    // Leave the browser time to start the download before the URL is released.
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
