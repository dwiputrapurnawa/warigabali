import { expect, test } from "vitest"
import { resolveBirthDauh } from "@/lib/wariga/padewasan-dauh"
import { calculateFiveYearCycle, calculateTriPremana } from "@/lib/wariga/petemon.dataset"
import { calculatePetemon, calculatePewacakan } from "@/lib/wariga/pewacakan.engine"
import { WRHASPATI_KALPA_PANCAWARA, WRHASPATI_KALPA_SAPTAWARA } from "@/lib/wariga/wrhaspati-kalpa.dataset"
import { BAYUH_UPASAKSI_OUTLINE } from "@/lib/wariga/bayuh-oton"

test("all Dauh starts and ends in WITA", () => {
  const starts = ["06:00","08:24","10:48","13:12","15:36","18:00","20:24","22:48","01:12","03:36"]
  const ends = ["08:23","10:47","13:11","15:35","17:59","20:23","22:47","01:11","03:35","05:59"]
  starts.forEach((start,i) => {
    for (const time of [start, ends[i]]) {
      const result = resolveBirthDauh("2024-03-01", time)
      expect(result.phase).toBe(i < 5 ? "RAHINA" : "WENGI")
      expect(result.dauhLabel).toBe("Dauh " + [1,2,3,4,5,5,4,3,2,1][i] + (i < 5 ? " Rahina (" : " Wengi (") + start + "–" + ends[i] + ")")
      expect(result.effectiveWarigaDateISO).toBe(time < "06:00" ? "2024-02-29" : "2024-03-01")
    }
  })
  expect(resolveBirthDauh("2025-01-01","00:00").effectiveWarigaDateISO).toBe("2024-12-31")
  expect(resolveBirthDauh("2025-01-01","23:59").isShiftedToPreviousDay).toBe(false)
  for (const time of [null, undefined, ""]) expect(resolveBirthDauh("2025-01-01",time).phase).toBeNull()
  for (const time of ["24:00","06:60","6:00","12:34:56"]) expect(()=>resolveBirthDauh("2025-01-01",time)).toThrow()
  expect(()=>resolveBirthDauh("2025-02-29")).toThrow()
})

test("civil birthday and effective Wariga day", () => {
  const birth = new Date("2024-02-29T16:00Z")
  const ref = new Date("2025-02-28T00:00Z")
  const early = calculatePewacakan(birth,ref,{}, "05:59")
  const previous = calculatePewacakan(new Date("2024-02-29T00:00Z"),ref)
  expect(early.birthDateISO).toBe("2024-03-01")
  expect(early.ageYears).toBe(0)
  expect(early.bayuhOton).toEqual(previous.bayuhOton)
  expect(early.saka).toEqual(previous.saka)
  expect(calculatePewacakan(birth,ref,{}, "06:00").pawukonDay).toBe(previous.pawukonDay + 1)
})

test("reference counts",()=>{
  expect(BAYUH_UPASAKSI_OUTLINE).toHaveLength(16)
  expect(Object.values(WRHASPATI_KALPA_PANCAWARA).map(p=>p.pengelukatan.jumlahMataAir)).toEqual([18,12,8,6,14])
  expect(Object.values(WRHASPATI_KALPA_SAPTAWARA).map(s=>s.santunKrepaSoroh)).toEqual([5,4,3,7,8,6,9])
})

test("Tri Premana wraps to 1 through 16",()=>{
  const names = ["Temu Sogo","Durbala","Tigama","Tukaran","Rahayu","Ala Dahat","Werdhi","Ala","Nemu Lara","Temudasa","Dahat Werdhi","Rahayu","Laba","Ala Dahat","Ala-Ayu","Kurang Pangan"]
  names.forEach((name,i)=>expect(calculateTriPremana(32+i+1)).toMatchObject({name,sisa16:i+1}))
  expect(calculateTriPremana(45).name).toBe("Laba")
  expect(calculateTriPremana(16).sisa16).toBe(16)
  expect(()=>calculateTriPremana(0)).toThrow()
  const date = new Date("2024-02-28T00:00Z")
  const result = calculatePetemon(date,date)
  expect(result.triPremana.combinedTriPremana).toBe(2*(15+result.personA.uripSadwara))
  expect(result.fiveYearCycle).toEqual(calculateFiveYearCycle(30))
})

test("five-year transitions, remainders and stopping conditions",()=>{
  expect(calculateFiveYearCycle(21).slice(0,3).map(p=>[p.current,p.quotient,p.remainder,p.name])).toEqual([[21,4,1,"Sri"],[17,3,2,"Gedong"],[14,2,4,"Pati"]])
  expect([5,6,7,8,9].map(n=>calculateFiveYearCycle(n)[0].name)).toEqual(["Sama","Sri","Gedong","Pete","Pati"])
  expect(calculateFiveYearCycle(4)).toEqual([])
  expect(calculateFiveYearCycle(5)).toHaveLength(1)
  expect(calculateFiveYearCycle(36)).toHaveLength(8)
  expect(calculateFiveYearCycle(36)[7].end).toBe(40)
})
