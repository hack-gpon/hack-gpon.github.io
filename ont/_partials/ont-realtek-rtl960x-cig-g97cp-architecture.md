## Architecture

Block diagram of the CIG G-97CP board (Realtek RTL9601D, die RTL9602C, Lexra RLX5281 CPU), used by the [CIG G-97CP](/ont-cig-g-97cp), the [Nokia G-010G-T](/ont-nokia-g-010g-t) and the [ZTE F6005](/ont-zte-f6005). The laser driver (LDD) and the limiting amplifier (LA) are in an external Semtech GN25L95 combo chip, which also provides the SFF-8472 diagnostics (A0h/A2h) and is controlled by the SoC through I2C. A Realtek RTL8221B 2.5G Ethernet PHY converts the HSGMII interface from the SoC to 2.5GBASE-T for the RJ45 port.

The [TP-Link XZ005-G6](/ont-tplink-xz005-g6#architecture) uses the same RTL9601D + RTL8221B architecture but with a UX3320S BOSA controller instead of the Semtech GN25L95, and 4 MB SPI NOR flash instead of 16 MB.

```mermaid
%%{ init: { 'flowchart': { 'htmlLabels': false, 'curve': 'stepBefore' } } }%%
flowchart LR
  Z[" "] <-- GPON ODN --> A(BOSA)

  subgraph OPT [Semtech GN25L95]
    B("LDD") ~~~
    C("LA") ~~~
    M("DDM")
  end

  subgraph SOC [Realtek RTL9601D]
    D("PON<br/>SERDES") <-->
    E("GPON<br/>MAC") <-->
    F("Switch<br/>core") <-->
    G("UNI<br/>SERDES")
    N("CPU port<br/>NIC") <--> P("Lexra<br/>RLX5281")
    H("I2C<br/>master")
    F <--> N
  end

  B --> A
  A --> C
  D --> B
  C --> D
  M <-- I2C --> H

  G <-- HSGMII --> PHY("Realtek<br/>RTL8221B<br/>2.5G PHY")
  PHY <-- 2.5GBASE-T --> X[" "]

  SOC ~~~ I("SPI NOR<br/>Flash<br/>16 MB")
  SOC ~~~ R("DRAM<br/>32 MB")

  classDef ghost fill:transparent,stroke:transparent,color:transparent
  class Z,X ghost
```
