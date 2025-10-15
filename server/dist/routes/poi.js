"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const typeorm_1 = require("typeorm");
const PointOfInterest_1 = require("../entity/PointOfInterest");
const router = express_1.default.Router();
// Get all POIs
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const poiRepository = (0, typeorm_1.getRepository)(PointOfInterest_1.PointOfInterest);
        const pois = yield poiRepository.find();
        res.json(pois);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching POIs' });
    }
}));
// Get POIs within radius
router.get('/nearby', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { latitude, longitude, radius } = req.query;
        const lat = parseFloat(latitude);
        const lon = parseFloat(longitude);
        const rad = parseFloat(radius);
        if (isNaN(lat) || isNaN(lon) || isNaN(rad)) {
            return res.status(400).json({ message: 'Invalid parameters' });
        }
        const poiRepository = (0, typeorm_1.getRepository)(PointOfInterest_1.PointOfInterest);
        // Using Postgres earth_distance function to find POIs within radius
        const pois = yield poiRepository
            .createQueryBuilder('poi')
            .where(`earth_distance(
          ll_to_earth($1, $2),
          ll_to_earth(poi.latitude, poi.longitude)
        ) <= $3`, [lat, lon, rad * 1000] // Convert km to meters
        )
            .getMany();
        res.json(pois);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching nearby POIs' });
    }
}));
// Create POI
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const poiRepository = (0, typeorm_1.getRepository)(PointOfInterest_1.PointOfInterest);
        const poi = poiRepository.create(req.body);
        yield poiRepository.save(poi);
        res.status(201).json(poi);
    }
    catch (error) {
        res.status(500).json({ message: 'Error creating POI' });
    }
}));
// Update POI
router.put('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const poiRepository = (0, typeorm_1.getRepository)(PointOfInterest_1.PointOfInterest);
        const poi = yield poiRepository.findOne({ where: { id: req.params.id } });
        if (!poi) {
            return res.status(404).json({ message: 'POI not found' });
        }
        poiRepository.merge(poi, req.body);
        const result = yield poiRepository.save(poi);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating POI' });
    }
}));
// Delete POI
router.delete('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const poiRepository = (0, typeorm_1.getRepository)(PointOfInterest_1.PointOfInterest);
        const result = yield poiRepository.delete(req.params.id);
        if (result.affected === 0) {
            return res.status(404).json({ message: 'POI not found' });
        }
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting POI' });
    }
}));
exports.default = router;
