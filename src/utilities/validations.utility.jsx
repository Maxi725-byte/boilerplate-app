export const isEmpty = (value) => {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim().length === 0) ||
    (typeof value === "object" && Object.keys(value).length === 0) ||
    (Array.isArray(value) && value.length === 0)
  );
};

export const isValidCurp = (curp) => {
  const regex =
    /^([A-Z][AEIOUX][A-Z]{2}\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])[HM](?:AS|B[CS]|C[CLMSH]|D[FG]|G[TR]|HG|JC|M[CNS]|N[ETL]|OC|PL|Q[TR]|S[PLR]|T[CSL]|VZ|YN|ZS)[B-DF-HJ-NP-TV-Z]{3}[A-Z\d])(\d)$/;
  return regex.test(curp);
};

export const isValidRfc = (rfc) => {
  const regex = /^([A-ZÑ&]{3,4})(\d{6})([A-Z\d]{3})?$/;
  return regex.test(rfc);
};

export const round = (value) => {
  const ranges = [
    {
      min: 0.0,
      max: 0.25999,
      round2: 0,
    },
    {
      min: 0.26,
      max: 0.75,
      round2: 0.5,
    },
    {
      min: 0.75001,
      max: 1,
      round2: 1,
    },
  ];
  const decimals = Number((value % 1).toFixed(5));
  const range = ranges.find(
    ({ min, max }) => decimals >= min && decimals <= max
  );
  const intValue = Math.floor(value);
  return intValue + range.round2;
};

export const formatCurrency = (value) => {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value);
};
