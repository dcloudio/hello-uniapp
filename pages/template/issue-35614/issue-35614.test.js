// uni-app自动化测试教程: https://uniapp.dcloud.net.cn/worktile/auto/hbuilderx-extension/

const containsVite = process.env.UNI_CLI_PATH.includes('uniapp-cli-vite')

async function getMeasureState(page) {
	return JSON.parse(await page.callMethod('jest_getState'))
}

// 等待页面记录的测量结果；exec 不回调时页面会超时记录 fail，这里最多等 4 秒，
// 保证断言以失败结束而不是一直挂起
async function waitMeasureState(page, key) {
	let state = 'pending'
	for (let i = 0; i < 20; i++) {
		await page.waitFor(200)
		const measureState = await getMeasureState(page)
		state = measureState[key]
		if (state !== 'pending') {
			break
		}
	}
	return state
}

describe('/pages/template/issue-35614/issue-35614', () => {
	// 页面使用组合式 API，仅 vue3 支持
	if (!containsVite) {
		it('仅支持 vue3', async () => {
			expect(1).toBe(1)
		})
		return
	}

	let page

	beforeAll(async () => {
		page = await program.reLaunch('/pages/template/issue-35614/issue-35614')
		await page.waitFor('view')
	})

	it('页面级查询（对照组）', async () => {
		const button = await page.$('#btn-page-measure')
		await button.tap()

		const state = await waitMeasureState(page, 'pageMeasure')
		console.log('页面级测量状态：', state)
		expect(state).toBe('success')

		const measureState = await getMeasureState(page)
		expect(measureState.pageWidth > 0).toBe(true)
		expect(measureState.pageHeight > 0).toBe(true)
	})

	it('组件内查询（复现）', async () => {
		const button = await page.$('#btn-component-measure')
		await button.tap()

		const state = await waitMeasureState(page, 'componentMeasure')
		console.log('组件内测量状态：', state)
		expect(state).toBe('success')

		const measureState = await getMeasureState(page)
		expect(measureState.componentWidth > 0).toBe(true)
		expect(measureState.componentHeight > 0).toBe(true)
	})
})
