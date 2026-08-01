import Dexie from 'dexie';

export const localDatabase = new Dexie('PeloPicoDataDB');

localDatabase.version(1).stores({
    Users: 'Id, Role, Email',
    Pets: 'Id, UserId',
    ClinicAppointments: 'Id, PetId, VeterinarianId',
    MedicalRecords: 'Id, PetId, VeterinarianId',
    PetVaccines: 'Id, MedicalRecordId',
    ClinicTreatments: 'Id, MedicalRecordId',
    Farms: 'Id, UserId, RegaCode',
    FarmVisits: 'Id, FarmId, VeterinarianId',
    SanitationCampaigns: 'Id, VisitId, ShareToken',
    FarmAnimals: 'Id, FarmId, EarTagNumber',
    PositiveAnimals: 'Id, SanitationCampaignId, AnimalId',
    FarmTreatments: 'Id, AnimalId, VisitId, ShareToken',
    syncQueue: '++id, actionType'
});