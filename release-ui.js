(() => {
  const label = document.getElementById('releaseVersion');
  if (label && typeof FAMILY_RELEASE !== 'undefined')
    label.textContent = `${FAMILY_RELEASE.channel} ${FAMILY_RELEASE.version}`;
})();
