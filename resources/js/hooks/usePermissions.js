import { usePage } from '@inertiajs/react';

const HIERARCHY = {
    admin:             10,
    red:               9,
    'ard-ts':          8,
    division_chief:    7,
    section_chief:     6,
    unit_head:         5,
    examiner:          4,
    investigator:      4,
    geodetic_engineer: 4,
    employee:          1,
};

export function usePermissions() {
    const { auth } = usePage().props;
    const user = auth?.user;
    const type = user?.user_type ?? '';
    const level = HIERARCHY[type] ?? 0;

    const is        = (...types) => types.includes(type);
    const atLeast   = (minType) => level >= (HIERARCHY[minType] ?? 0);

    return {
        user,
        type,
        level,
        is,
        atLeast,

        // Named shortcuts
        isAdmin:           is('admin'),
        isRed:             is('admin', 'red'),
        isArdTs:           is('admin', 'red', 'ard-ts'),
        isDivisionChief:   atLeast('division_chief'),
        isSectionChief:    atLeast('section_chief'),
        isUnitHead:        atLeast('unit_head'),
        isExaminer:        is('examiner'),
        isInvestigator:    is('investigator'),
        isGeodetic:        is('geodetic_engineer'),

        // Permission checks
        canManageUsers:    atLeast('division_chief'),
        canActivateUsers:  atLeast('ard-ts'),
        canReject:         atLeast('unit_head') || is('examiner', 'investigator', 'geodetic_engineer'),
        canAssignExaminer: atLeast('unit_head'),
        canEndorseSMD:     is('geodetic_engineer', 'admin'),
        canApproveStage27: is('red', 'admin'),

        // Is user assigned to a given stage number?
        hasStageAccess: (stageNumber) => {
            if (atLeast('red')) return true;
            return user?.assigned_stages?.some(s => s.stage_number === stageNumber) ?? false;
        },
    };
}
