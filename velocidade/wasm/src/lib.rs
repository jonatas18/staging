//! Motor de calculo do teste de velocidade, em Rust, para WebAssembly.
//!
//! Sao funcoes puras (sem rede, sem DOM): recebem numeros e devolvem numeros.
//! A parte de rede (download/upload/ping) continua em JavaScript, porque o
//! WebAssembly nao faz requisicoes de rede sozinho. Os calculos usam estas
//! funcoes quando o modulo WASM esta pronto; se nao estiver, a pagina usa
//! as mesmas formulas em JavaScript (mesmos resultados).

use wasm_bindgen::prelude::*;

/// Limita um valor a 0..100, como o `clamp` do JavaScript (NaN continua NaN).
fn clamp(v: f64) -> f64 {
    if v.is_nan() {
        return f64::NAN;
    }
    v.max(0.0).min(100.0)
}

/// Mediana de uma lista de numeros. Devolve NaN se a lista estiver vazia.
#[wasm_bindgen]
pub fn median(values: &[f64]) -> f64 {
    if values.is_empty() {
        return f64::NAN;
    }
    let mut v = values.to_vec();
    v.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    let n = v.len();
    if n % 2 == 1 {
        v[n / 2]
    } else {
        (v[n / 2 - 1] + v[n / 2]) / 2.0
    }
}

/// Jitter: variacao media absoluta entre medicoes consecutivas.
/// Devolve NaN se houver menos de 2 amostras.
#[wasm_bindgen]
pub fn jitter(samples: &[f64]) -> f64 {
    if samples.len() < 2 {
        return f64::NAN;
    }
    let mut sum = 0.0;
    for w in samples.windows(2) {
        sum += (w[1] - w[0]).abs();
    }
    sum / (samples.len() - 1) as f64
}

/// Coeficiente de variacao (desvio padrao / media).
/// Devolve NaN se houver menos de 3 amostras ou a media nao for positiva.
#[wasm_bindgen]
pub fn cv(values: &[f64]) -> f64 {
    if values.len() < 3 {
        return f64::NAN;
    }
    let m = values.iter().sum::<f64>() / values.len() as f64;
    if !(m > 0.0) {
        return f64::NAN;
    }
    let var = values.iter().map(|x| (x - m) * (x - m)).sum::<f64>() / values.len() as f64;
    var.sqrt() / m
}

/// Taxas por janelas de ~500 ms, descartando a aceleracao inicial.
/// `times`: milissegundos de cada marca; `bytes`: bytes acumulados de cada marca.
/// `from_ms`: ignora marcas antes deste instante (ex.: 1500 ms).
/// Devolve as taxas em Mbps.
#[wasm_bindgen]
pub fn window_rates(times: &[f64], bytes: &[f64], from_ms: f64) -> Vec<f64> {
    let mut out = Vec::new();
    let mut a: Option<(f64, f64)> = None;
    for i in 0..times.len().min(bytes.len()) {
        let (ms, b) = (times[i], bytes[i]);
        if ms < from_ms {
            continue;
        }
        match a {
            None => a = Some((ms, b)),
            Some((ams, ab)) => {
                if ms - ams >= 500.0 {
                    out.push((b - ab) * 8.0 / ((ms - ams) / 1000.0) / 1e6);
                    a = Some((ms, b));
                }
            }
        }
    }
    out
}

/// Aumento de latencia sob carga de uma fase (download ou upload).
/// Devolve NaN se houver menos de 3 amostras; senao, no minimo 0.
#[wasm_bindgen]
pub fn bloat_increase(idle_med: f64, samples: &[f64]) -> f64 {
    if samples.len() < 3 {
        return f64::NAN;
    }
    (median(samples) - idle_med).max(0.0)
}

/// Nota de bufferbloat (A+ ate F) a partir do aumento em milissegundos.
#[wasm_bindgen]
pub fn bloat_grade(increase_ms: f64) -> String {
    if increase_ms < 5.0 {
        "A+".into()
    } else if increase_ms < 30.0 {
        "A".into()
    } else if increase_ms < 60.0 {
        "B".into()
    } else if increase_ms < 200.0 {
        "C".into()
    } else if increase_ms < 400.0 {
        "D".into()
    } else {
        "F".into()
    }
}

/// Estabilidade de 0 a 100, a partir do coeficiente de variacao,
/// do jitter (ms) e da perda de pacotes (%).
#[wasm_bindgen]
pub fn stability(cv: f64, jit_ms: f64, loss_pct: f64) -> f64 {
    let s_speed = clamp(100.0 - cv * 150.0);
    let s_jit = clamp(100.0 - jit_ms * 2.5);
    let s_loss = clamp(100.0 - loss_pct * 20.0);
    (0.5 * s_speed + 0.3 * s_jit + 0.2 * s_loss).round()
}

/// Escala logaritmica do medidor (0..1) para um valor em Mbps.
#[wasm_bindgen]
pub fn frac(v: f64) -> f64 {
    ((1.0 + v).log10() / 3.0).min(1.0)
}

/// Normalizacao logaritmica 0..100 (usada na classificacao).
#[wasm_bindgen]
pub fn logs(v: f64, cap: f64) -> f64 {
    clamp(100.0 * (1.0 + v).log10() / (1.0 + cap).log10())
}

/// Interpolacao linear 0..100 entre um valor bom e um ruim (usada na classificacao).
#[wasm_bindgen]
pub fn lin(v: f64, good: f64, bad: f64) -> f64 {
    clamp(100.0 * (bad - v) / (bad - good))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn median_ok() {
        assert_eq!(median(&[1.0, 3.0, 2.0]), 2.0);
        assert_eq!(median(&[1.0, 2.0, 3.0, 4.0]), 2.5);
        assert!(median(&[]).is_nan());
    }
    #[test]
    fn jitter_ok() {
        // (|12-10| + |11-12|) / 2 = 1.5
        assert!((jitter(&[10.0, 12.0, 11.0]) - 1.5).abs() < 1e-9);
        assert!(jitter(&[5.0]).is_nan());
    }
    #[test]
    fn cv_ok() {
        assert_eq!(cv(&[10.0, 10.0, 10.0]), 0.0);
        assert!(cv(&[1.0, 2.0]).is_nan());
    }
    #[test]
    fn window_rates_ok() {
        // a partir de 1500 ms: (25.000.000-18.750.000)*8/0,5s = 100 Mbps
        let r = window_rates(&[0.0, 500.0, 1000.0, 1500.0, 2000.0], &[0.0, 6_250_000.0, 12_500_000.0, 18_750_000.0, 25_000_000.0], 1500.0);
        assert_eq!(r.len(), 1);
        assert!((r[0] - 100.0).abs() < 1e-9);
    }
    #[test]
    fn bloat_ok() {
        assert_eq!(bloat_grade(3.0), "A+");
        assert_eq!(bloat_grade(100.0), "C");
        assert_eq!(bloat_grade(500.0), "F");
        assert!((bloat_increase(10.0, &[10.0, 12.0, 14.0]) - 2.0).abs() < 1e-9);
        assert!(bloat_increase(10.0, &[1.0, 2.0]).is_nan());
    }
    #[test]
    fn stability_ok() {
        assert_eq!(stability(0.0, 0.0, 0.0), 100.0);
    }
    #[test]
    fn frac_logs_lin_ok() {
        assert_eq!(frac(0.0), 0.0);
        assert_eq!(frac(999.0), 1.0);
        assert_eq!(logs(100.0, 100.0), 100.0);
        assert_eq!(logs(0.0, 100.0), 0.0);
        assert_eq!(lin(20.0, 20.0, 150.0), 100.0);
        assert_eq!(lin(150.0, 20.0, 150.0), 0.0);
    }
}
