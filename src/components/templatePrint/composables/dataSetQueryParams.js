const ROUTINE_INSPECTION_DATA_SET_IDS = new Set(['cgjyhz', 'cgjyxm']);
const ROUTINE_INSPECTION_LAB_ID_DATA_SET_ID = 'cgjyhzcs';

const splitDataSetIds = (dataSetId) => {
  if (!dataSetId) {
    return [];
  }

  return String(dataSetId)
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
};

export const createDataSetQueryString = (params = {}) => {
  const entries = Object.entries(params).filter(([, value]) => {
    return value !== null && value !== undefined;
  });

  return new URLSearchParams(entries).toString();
};

export const buildDataSetSearchParams = (searchParams = {}, barCode) => {
  const requestSearchParams = { ...searchParams };
  delete requestSearchParams.barCode;

  const normalizedBarCode = barCode === null || barCode === undefined
    ? ''
    : String(barCode).trim();

  if (normalizedBarCode) {
    requestSearchParams.barCode = normalizedBarCode;
  }

  return requestSearchParams;
};

export const isRoutineInspectionDataSet = (dataSetId) => {
  const ids = splitDataSetIds(dataSetId);
  return ids.length > 0 && ids.every((id) => ROUTINE_INSPECTION_DATA_SET_IDS.has(id));
};

const isRoutineInspectionWithLabIdDataSet = (dataSetId) => {
  const ids = splitDataSetIds(dataSetId);
  return ids.includes(ROUTINE_INSPECTION_LAB_ID_DATA_SET_ID)
    && ids.every((id) => (
      id === ROUTINE_INSPECTION_LAB_ID_DATA_SET_ID
      || ROUTINE_INSPECTION_DATA_SET_IDS.has(id)
    ));
};

export const buildDataSetQueryParams = ({
  dataSetId,
  templateId,
  mainId,
  itemId,
  searchParams = {}
}) => {
  if (isRoutineInspectionWithLabIdDataSet(dataSetId)) {
    const { barCode, ...restSearchParams } = searchParams;

    return {
      tplId: templateId,
      id: mainId,
      labId: itemId,
      ...restSearchParams
    };
  }

  if (isRoutineInspectionDataSet(dataSetId)) {
    const { barCode, labId, ...restSearchParams } = searchParams;

    return {
      tplId: templateId,
      id: itemId,
      ...restSearchParams
    };
  }

  return {
    tplId: templateId,
    id: mainId,
    labId: itemId,
    ...searchParams
  };
};
