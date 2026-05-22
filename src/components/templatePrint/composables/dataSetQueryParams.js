const ROUTINE_INSPECTION_DATA_SET_IDS = new Set(['cgjyhz', 'cgjyxm']);

const splitDataSetIds = (dataSetId) => {
  if (!dataSetId) {
    return [];
  }

  return String(dataSetId)
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
};

export const isRoutineInspectionDataSet = (dataSetId) => {
  const ids = splitDataSetIds(dataSetId);
  return ids.length > 0 && ids.every((id) => ROUTINE_INSPECTION_DATA_SET_IDS.has(id));
};

export const buildDataSetQueryParams = ({
  dataSetId,
  templateId,
  mainId,
  itemId,
  searchParams = {}
}) => {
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
