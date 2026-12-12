// Dimuat di proses web: bila induknya mati (jendela ditutup paksa, proses dibunuh), web ikut mati dan port dilepas.
// Cucu proses mewarisi berkas ini lewat execArgv, jadi hanya anak langsung yang bertindak.
if (process.send && process.env.HR_INDUK === String(process.ppid)) {
  process.on('disconnect', () => process.exit(0));
  process.channel?.unref();
}
