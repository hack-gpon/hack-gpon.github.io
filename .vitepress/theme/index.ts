import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import AsciiHex from './components/AsciiHex.vue'
import ChipsetDevices from './components/ChipsetDevices.vue'
import ChipsetFirmwares from './components/ChipsetFirmwares.vue'
import ChipsetIndex from './components/ChipsetIndex.vue'
import CigPassword from './components/CigPassword.vue'
import CongestionTest from './components/CongestionTest.vue'
import CrcVerifier from './components/CrcVerifier.vue'
import CiteAs from './components/CiteAs.vue'
import EthernetPins from './components/EthernetPins.vue'
import FirmwareBadge from './components/FirmwareBadge.vue'
import FirmwareCompatibility from './components/FirmwareCompatibility.vue'
import FirmwareIndex from './components/FirmwareIndex.vue'
import FirmwareList from './components/FirmwareList.vue'
import GtcFrame from './components/GtcFrame.vue'
import GponDiagram from './components/GponDiagram.vue'
import UploadBuffer from './components/UploadBuffer.vue'
import MolexWiring from './components/MolexWiring.vue'
import GtcLayers from './components/GtcLayers.vue'
import ConnectorReflection from './components/ConnectorReflection.vue'
import NokiaName from './components/NokiaName.vue'
import OpticalClasses from './components/OpticalClasses.vue'
import OpticalStatus from './components/OpticalStatus.vue'
import OnuActivation from './components/OnuActivation.vue'
import PonDba from './components/PonDba.vue'
import PonDbaExample from './components/PonDbaExample.vue'
import PonIdentifiers from './components/PonIdentifiers.vue'
import PonMultiplexing from './components/PonMultiplexing.vue'
import PonWavelengths from './components/PonWavelengths.vue'
import PowerBudget from './components/PowerBudget.vue'
import GuidedDiagnosis from './components/GuidedDiagnosis.vue'
import HisensePloam from './components/HisensePloam.vue'
import HomePage from './components/HomePage.vue'
import ImageFigure from './components/ImageFigure.vue'
import LantiqEeprom from './components/LantiqEeprom.vue'
import Mermaid from './components/Mermaid.vue'
import ModuleList from './components/ModuleList.vue'
import OntFinder from './components/OntFinder.vue'
import OntIdentities from './components/OntIdentities.vue'
import NokiaFirmware from './components/NokiaFirmware.vue'
import NokiaSerial from './components/NokiaSerial.vue'
import OmciVlanParser from './components/OmciVlanParser.vue'
import OntPassword from './components/OntPassword.vue'
import RootLantiq from './components/RootLantiq.vue'
import OntDrawing from './components/OntDrawing.vue'
import RouterFreedom from './components/RouterFreedom.vue'
import SfpDrawing from './components/SfpDrawing.vue'
import SfpEeprom from './components/SfpEeprom.vue'
import SfpSerial from './components/SfpSerial.vue'
import SpeedCalculator from './components/SpeedCalculator.vue'
import SystemStats from './components/SystemStats.vue'
import WifiList from './components/WifiList.vue'
import WifiSpeed from './components/WifiSpeed.vue'
import YmodemLantiq from './components/YmodemLantiq.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app, router }) {
    app.component('AsciiHex', AsciiHex)
    app.component('ChipsetDevices', ChipsetDevices)
    app.component('ChipsetFirmwares', ChipsetFirmwares)
    app.component('ChipsetIndex', ChipsetIndex)
    app.component('ModuleList', ModuleList)
    app.component('OntFinder', OntFinder)
    app.component('OntIdentities', OntIdentities)
    app.component('CigPassword', CigPassword)
    app.component('CongestionTest', CongestionTest)
    app.component('CrcVerifier', CrcVerifier)
    app.component('CiteAs', CiteAs)
    app.component('EthernetPins', EthernetPins)
    app.component('FirmwareBadge', FirmwareBadge)
    app.component('FirmwareCompatibility', FirmwareCompatibility)
    app.component('FirmwareIndex', FirmwareIndex)
    app.component('FirmwareList', FirmwareList)
    app.component('GtcFrame', GtcFrame)
    app.component('GponDiagram', GponDiagram)
    app.component('UploadBuffer', UploadBuffer)
    app.component('MolexWiring', MolexWiring)
    app.component('GtcLayers', GtcLayers)
    app.component('ConnectorReflection', ConnectorReflection)
    app.component('NokiaName', NokiaName)
    app.component('OpticalClasses', OpticalClasses)
    app.component('OpticalStatus', OpticalStatus)
    app.component('OnuActivation', OnuActivation)
    app.component('PonDba', PonDba)
    app.component('PonDbaExample', PonDbaExample)
    app.component('PonIdentifiers', PonIdentifiers)
    app.component('PonMultiplexing', PonMultiplexing)
    app.component('PonWavelengths', PonWavelengths)
    app.component('PowerBudget', PowerBudget)
    app.component('GuidedDiagnosis', GuidedDiagnosis)
    app.component('HisensePloam', HisensePloam)
    app.component('HomePage', HomePage)
    app.component('ImageFigure', ImageFigure)
    app.component('LantiqEeprom', LantiqEeprom)
    app.component('Mermaid', Mermaid)
    app.component('NokiaFirmware', NokiaFirmware)
    app.component('NokiaSerial', NokiaSerial)
    app.component('OmciVlanParser', OmciVlanParser)
    app.component('OntPassword', OntPassword)
    app.component('RootLantiq', RootLantiq)
    app.component('OntDrawing', OntDrawing)
    app.component('RouterFreedom', RouterFreedom)
    app.component('SfpDrawing', SfpDrawing)
    app.component('SfpEeprom', SfpEeprom)
    app.component('SfpSerial', SfpSerial)
    app.component('SpeedCalculator', SpeedCalculator)
    app.component('SystemStats', SystemStats)
    app.component('WifiList', WifiList)
    app.component('WifiSpeed', WifiSpeed)
    app.component('YmodemLantiq', YmodemLantiq)

    // Every page URL ends with a slash (as with Jekyll): fix links written without it
    router.onBeforeRouteChange = (to) => {
      const url = new URL(to, 'http://localhost')
      if (url.pathname !== '/' && !url.pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(url.pathname)) {
        router.go(url.pathname + '/' + url.search + url.hash)
        return false
      }
    }
  }
} satisfies Theme
