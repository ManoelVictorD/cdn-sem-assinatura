// ESP-14 (2026-12-25): tabela de decisao do risco da carga de CDN.
// Condicoes: host de CDN conhecido ou nao, versao fixada ou flutuante,
// integridade ausente, fraca ou forte. Colunas viaveis exercidas
// abaixo combinando as tres condicoes da regra central.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ehCdn, integridadeValida, versaoFixada } from "../src/lib/auditor.js";

describe("tabela de decisao: carga de CDN", () => {
  it("host de CDN conhecido e subdominio dele sao CDN", () => {
    assert.equal(ehCdn("cdn.jsdelivr.net"), true);
    assert.equal(ehCdn("espelho.cdn.jsdelivr.net"), true);
  });
  it("host proprio nao e CDN", () => {
    assert.equal(ehCdn("exemplo.com.br"), false);
  });
  it("versao fixada passa e flutuante reprova", () => {
    assert.equal(versaoFixada("https://cdn.jsdelivr.net/npm/x@1.2.3/x.js"), true);
    assert.equal(versaoFixada("https://cdn.jsdelivr.net/npm/x@latest/x.js"), false);
    assert.equal(versaoFixada("https://cdn.jsdelivr.net/npm/x@^1/x.js"), false);
  });
  it("integridade ausente, fraca e forte sao distinguidas", () => {
    assert.equal(integridadeValida("").estado, "ausente");
    assert.notEqual(integridadeValida("md5-abc").estado, "forte");
    const forte = "sha384-" + "A".repeat(64);
    assert.equal(integridadeValida(forte).estado, "forte");
  });
});
