// Dipakai aplikasi dan scripts/*.mjs, jadi JavaScript biasa.
// CA akar publik Supabase (bukan rahasia), sama dengan prod-ca-2021.crt di repo supabase/cli. Berlaku sampai 26-04-2031.
const CA_SUPABASE = `
-----BEGIN CERTIFICATE-----
MIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL
BQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l
dyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh
c2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow
azELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD
YXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug
Um9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW
QyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q
DmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2
GtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi
cvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4
O4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt
NaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX
uXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt
aUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU
tVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b
VW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6
jB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx
Cea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2
CMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P
o/bKiIz+Fq8=
-----END CERTIFICATE-----
`;

/**
 * Setelan `pg` untuk satu URL. Host Supabase selalu TLS dengan sertifikat yang diverifikasi, apa pun sslmode di URL-nya:
 * `sslmode=require` hanya mengenkripsi, jadi penyadap di tengah bisa menyamar sebagai basis data.
 * @param {string} url
 * @returns {{ connectionString: string, ssl?: { ca: string, rejectUnauthorized: true } }}
 */
export function sambungan(url) {
  if (!URL.canParse(url)) throw new Error('URL basis data tidak sah. Tanda khusus di kata sandi harus dikodekan (@ menjadi %40).');
  const u = new URL(url);
  if (!/\.supabase\.(co|com)$/i.test(u.hostname)) return { connectionString: url };
  // Parameter ssl di URL mengalahkan setelan `ssl`, jadi dibuang.
  for (const k of [...u.searchParams.keys()]) if (/^(ssl|uselibpqcompat)/i.test(k)) u.searchParams.delete(k);
  return { connectionString: u.href, ssl: { ca: CA_SUPABASE, rejectUnauthorized: true } };
}

export const SKEMA_KUNCI = `create table if not exists kunci_orang (
    kunci_id uuid primary key, tenant_id uuid not null, orang_id uuid not null, tujuan text not null, dibungkus bytea,
    dibuat_pada timestamptz not null default now(), dimusnahkan_pada timestamptz, check ((dibungkus is null) = (dimusnahkan_pada is not null)));
    create unique index if not exists kunci_hidup on kunci_orang (tenant_id, orang_id, tujuan) where dimusnahkan_pada is null`;
