## Architecture

Block diagram of the Realtek RTL9601CI (Lexra CPU) on the HiSense LTE3415-SH+ board, used by the [Vantiva AFM0003](/ont-technicolor-afm0003) and the [LEOX LXT-010S-H](/ont-leox-lxt-010s-h). Like the RTL9601D, the laser driver (LDD) and the limiting amplifier (LA) are in an external optics driver chip — the specific chip has not been identified from software access (the Luna SDK `rtkbosa` utility probes for the Realtek RTL8290 and the Semtech GN25L95, which are common in RTL960x designs). The SFP EEPROM (SFF-8472 A0h) is emulated by the SoC. Unlike other RTL9601CI sticks that use 8–16 MB SPI NOR flash, this board has 128 MB NAND flash.

```mermaid
%%{ init: { 'flowchart': { 'htmlLabels': false, 'curve': 'stepBefore' } } }%%
flowchart LR
  Z[" "] <-- GPON ODN --> A(BOSA)

  subgraph OPT ["Optics driver (unidentified)"]
    B("LDD") ~~~
    C("LA")
  end

  subgraph SOC [Realtek RTL9601CI]
    D("PON<br/>SERDES") <-->
    E("GPON<br/>MAC") <-->
    F("Switch<br/>core") <-->
    G("UNI<br/>SERDES")
    N("CPU port<br/>NIC") <--> P("Lexra")
    H("I2C<br/>master") ~~~ S("SFP EEPROM<br/>emulation")
    F <--> N
  end

  B --> A
  A --> C
  D --> B
  C --> D

  G <-- 1000BASE-X/HSGMII --> X[" "]
  S <-- I2C --> Y[" "]

  SOC ~~~ I("NAND<br/>Flash<br/>128 MB")
  SOC ~~~ R("DRAM<br/>32 MB")

  classDef ghost fill:transparent,stroke:transparent,color:transparent
  class Z,X,Y ghost
```
